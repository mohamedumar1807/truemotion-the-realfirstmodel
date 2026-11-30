import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { firestoreDb } from './firebaseClient';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseStorageConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let supabaseClient: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!isSupabaseStorageConfigured) {
    throw new Error(
      'Supabase Storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.'
    );
  }
  if (!supabaseClient) {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseClient;
}

export type TrustMartBucket =
  | 'seller-documents'
  | 'product-media'
  | 'complaint-evidence'
  | 'investigation-attachments'
  | 'platform-assets';

const PRIVATE_BUCKETS: TrustMartBucket[] = [
  'seller-documents',
  'complaint-evidence',
  'investigation-attachments',
];

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB
const ALLOWED_MIME_PREFIXES = ['image/', 'video/', 'application/pdf'];

export interface UploadedSupabaseFileMetadata {
  fileId: string;
  originalFilename: string;
  bucket: TrustMartBucket;
  storagePath: string;
  accessUrl: string;
  contentType: string;
  fileSize: number;
  uploadedBy: string;
  relatedEntityId: string;
  fileCategory: string;
  sha256: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

async function computeSha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Uploads evidence/media to Supabase Storage Buckets (via server-validated
 * /api/storage/upload or direct Supabase client) and records immutable
 * file metadata + SHA-256 integrity hash in Cloud Firestore.
 */
export async function uploadFileToSupabaseBucket(params: {
  file: File;
  bucket: TrustMartBucket;
  folderPath: string;
  relatedEntityId: string;
  uploadedBy: string;
  fileCategory: string;
}): Promise<UploadedSupabaseFileMetadata> {
  const { file, bucket, folderPath, relatedEntityId, uploadedBy, fileCategory } = params;

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File exceeds 25MB maximum upload limit.');
  }
  const isAllowed = ALLOWED_MIME_PREFIXES.some((prefix) => file.type.startsWith(prefix));
  if (!isAllowed) {
    throw new Error(`Unsupported file type (${file.type}). Allowed: images, videos, PDF.`);
  }

  let metadata: UploadedSupabaseFileMetadata | null = null;

  // Prefer server-validated upload (handles private buckets & authoritative SHA-256)
  try {
    const base64Data = await fileToBase64(file);
    const resp = await fetch('/api/storage/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bucket,
        folderPath,
        fileName: file.name,
        contentType: file.type,
        base64Data,
      }),
    });
    if (resp.ok) {
      const json = await resp.json();
      if (json?.success && json?.data) {
        metadata = {
          ...json.data,
          uploadedBy,
          relatedEntityId,
          fileCategory,
        };
      }
    }
  } catch {
    // Fallback to direct Supabase browser SDK if backend route is unavailable
  }

  if (!metadata) {
    const supabase = getSupabase();
    const sha256 = await computeSha256Hex(file);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileId = `file-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const storagePath = `${folderPath}/${fileId}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      throw new Error(`Supabase Storage upload failed: ${uploadError.message}`);
    }

    let accessUrl = '';
    if (PRIVATE_BUCKETS.includes(bucket)) {
      const { data: signedData, error: signErr } = await supabase.storage
        .from(bucket)
        .createSignedUrl(storagePath, 3600);
      if (signErr) {
        throw new Error(`Failed to generate signed URL: ${signErr.message}`);
      }
      accessUrl = signedData.signedUrl;
    } else {
      const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      accessUrl = pubData.publicUrl;
    }

    metadata = {
      fileId,
      originalFilename: file.name,
      bucket,
      storagePath,
      accessUrl,
      contentType: file.type,
      fileSize: file.size,
      uploadedBy,
      relatedEntityId,
      fileCategory,
      sha256: `sha256:${sha256}`,
    };
  }

  void setDoc(doc(firestoreDb, 'file_metadata', metadata.fileId), {
    ...metadata,
    storageProvider: 'supabase',
    uploadedAt: serverTimestamp(),
  }).catch(() => {});

  return metadata;
}

export async function getSignedSupabaseUrl(
  bucket: TrustMartBucket,
  storagePath: string,
  expiresInSeconds = 900
): Promise<string> {
  const resp = await fetch('/api/storage/signed-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucket, storagePath, expiresInSeconds }),
  });
  if (resp.ok) {
    const json = await resp.json();
    if (json?.signedUrl) return json.signedUrl;
  }

  const supabase = getSupabase();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) {
    throw new Error(`Signed URL generation failed: ${error.message}`);
  }
  return data.signedUrl;
}

/**
 * Converts a data URI or blob URL (e.g. from camera capture / file preview)
 * into a File and uploads it to the specified Supabase Storage bucket.
 * If the input is already an http(s) URL, returns it unchanged.
 */
export async function uploadDataUrlToSupabaseBucket(params: {
  dataUrl: string;
  fileName: string;
  bucket: TrustMartBucket;
  folderPath: string;
  relatedEntityId: string;
  uploadedBy: string;
  fileCategory: string;
}): Promise<string> {
  const { dataUrl, fileName, ...rest } = params;
  if (!dataUrl) return '';
  if (dataUrl.startsWith('http://') || dataUrl.startsWith('https://')) {
    return dataUrl;
  }

  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const rawMime = blob.type || (fileName.endsWith('.webm') ? 'video/webm' : 'image/jpeg');
  const mime = rawMime.split(';')[0].trim();
  const file = new File([blob], fileName, { type: mime });
  const uploaded = await uploadFileToSupabaseBucket({ file, ...rest });
  return uploaded.accessUrl;
}
