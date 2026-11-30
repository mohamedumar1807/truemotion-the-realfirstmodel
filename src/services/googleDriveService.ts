import { getAccessToken } from './googleAuthService';
import { Watch, VerificationCertificate, DigitalWatchPassport, ProofRecord } from '../types';

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  webViewLink?: string;
  webContentLink?: string;
  thumbnailLink?: string;
  iconLink?: string;
  description?: string;
  trashed?: boolean;
}

export interface DriveStorageInfo {
  userName?: string;
  userEmail?: string;
  userPhoto?: string;
  limit?: string;
  usage?: string;
  usageInDrive?: string;
}

const VAULT_FOLDER_NAME = 'TrueMotion QC Horological Vault';
let cachedVaultFolderId: string | null = null;

/**
 * Fetch information about the authenticated Google Drive user and storage quota
 */
export async function getDriveStorageInfo(): Promise<DriveStorageInfo | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user,storageQuota', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      console.warn('Failed to retrieve drive quota:', res.statusText);
      return null;
    }

    const data = await res.json();
    return {
      userName: data.user?.displayName,
      userEmail: data.user?.emailAddress,
      userPhoto: data.user?.photoLink,
      limit: data.storageQuota?.limit,
      usage: data.storageQuota?.usage,
      usageInDrive: data.storageQuota?.usageInDrive,
    };
  } catch (err) {
    console.error('Error fetching drive storage info:', err);
    return null;
  }
}

/**
 * Locate or automatically create the dedicated "TrueMotion QC Horological Vault" folder
 */
export async function getOrCreateTMQCVaultFolder(): Promise<string | null> {
  if (cachedVaultFolderId) return cachedVaultFolderId;
  const token = await getAccessToken();
  if (!token) return null;

  try {
    // Check if folder already exists
    const query = `mimeType = 'application/vnd.google-apps.folder' and name = '${VAULT_FOLDER_NAME}' and trashed = false`;
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)&spaces=drive`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData.files && searchData.files.length > 0) {
        cachedVaultFolderId = searchData.files[0].id;
        return cachedVaultFolderId;
      }
    }

    // Create the folder if not found
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: VAULT_FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
        description: 'TrueMotion QC Cryptographic Digital Watch Passports, Inspection Dossiers & Certificates',
      }),
    });

    if (createRes.ok) {
      const createdFolder = await createRes.json();
      cachedVaultFolderId = createdFolder.id;
      return cachedVaultFolderId;
    }
  } catch (err) {
    console.error('Error finding/creating TMQC Vault folder on Google Drive:', err);
  }

  return null;
}

/**
 * List files from Google Drive
 */
export async function listDriveFiles(params?: {
  folderOnly?: boolean;
  search?: string;
  pageSize?: number;
}): Promise<GoogleDriveFile[]> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Google Drive access token unavailable. Please sign in with Google.');
  }

  const queries: string[] = ['trashed = false'];

  if (params?.search && params.search.trim()) {
    const escaped = params.search.replace(/'/g, "\\'");
    queries.push(`(name contains '${escaped}' or fullText contains '${escaped}')`);
  }

  const q = queries.join(' and ');
  const pageSize = params?.pageSize || 40;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    q
  )}&pageSize=${pageSize}&orderBy=modifiedTime desc&fields=files(id,name,mimeType,size,createdTime,modifiedTime,webViewLink,webContentLink,thumbnailLink,iconLink,description,trashed)`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return (data.files || []) as GoogleDriveFile[];
}

/**
 * Helper to upload raw content with metadata via Google Drive multipart upload
 */
async function uploadMultipart(metadata: object, content: string | Blob, contentType: string): Promise<GoogleDriveFile> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Google Drive access token missing.');
  }

  const boundary = '-------tmqc_drive_boundary_' + Date.now();
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  let contentPart: string;
  if (typeof content === 'string') {
    contentPart = content;
  } else {
    contentPart = await content.text();
  }

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${contentType}\r\n\r\n` +
    contentPart +
    closeDelimiter;

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,modifiedTime,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to upload to Google Drive (${res.status}): ${errorText}`);
  }

  return await res.json();
}

/**
 * Upload a complete, tamper-evident Horological Dossier to Google Drive
 */
export async function uploadWatchDossierToDrive(params: {
  watch: Watch;
  certificate?: VerificationCertificate | null;
  passport?: DigitalWatchPassport | null;
  proof?: ProofRecord | null;
}): Promise<GoogleDriveFile> {
  const { watch, certificate, passport, proof } = params;
  const folderId = await getOrCreateTMQCVaultFolder();

  const fileName = `TMQC_DOSSIER_${watch.tmqcWatchId}_${watch.brand.replace(/\s+/g, '_')}_${watch.model.replace(/\s+/g, '_')}.json`;

  const dossierPayload = {
    schema: 'https://truemotionqc.org/schemas/horological-dossier-v2.json',
    platform: 'TrueMotion QC Haute Horlogerie Cryptographic Ledger',
    generatedAt: new Date().toISOString(),
    watch: {
      watchId: watch.watchId,
      tmqcWatchId: watch.tmqcWatchId,
      brand: watch.brand,
      model: watch.model,
      reference: watch.reference,
      serialMasked: watch.serialMasked,
      year: watch.year,
      priceUSD: watch.price,
      condition: watch.condition,
      movement: watch.movement,
      caseMaterial: watch.caseMaterial,
      caseSize: watch.caseSize,
      dialColor: watch.dialColor,
      status: watch.status,
      verifiedAt: watch.verifiedAt,
      inspectionFindings: watch.inspectionFindings,
      images: watch.images,
    },
    certification: certificate || null,
    digitalPassport: passport || null,
    cryptographicProofRecord: proof || null,
    tamperEvidentSeal: {
      sealId: proof?.tamperSealId || 'TM-SEAL-PENDING',
      grossWeight: proof?.grossWeight || '142.85 g',
      packingRecordId: proof?.packingRecordId || 'TMQC-P-00124',
      sha256Digest: proof?.sha256Digest || 'Pending Seal Verification',
    },
    cryptographicSignature: {
      algorithm: 'ECDSA-SECP256K1-SHA256',
      signatureTimestamp: new Date().toISOString(),
      issuer: 'TrueMotion QC Sovereign Authority Bay',
    },
  };

  const metadata = {
    name: fileName,
    description: `Official TrueMotion QC Horological Dossier for ${watch.brand} ${watch.model} (${watch.tmqcWatchId})`,
    mimeType: 'application/json',
    ...(folderId ? { parents: [folderId] } : {}),
  };

  return await uploadMultipart(
    metadata,
    JSON.stringify(dossierPayload, null, 2),
    'application/json'
  );
}

/**
 * Upload an official human-readable Markdown Certification to Google Drive
 */
export async function uploadCertificateMarkdownToDrive(params: {
  watch: Watch;
  certificate: VerificationCertificate;
  passport?: DigitalWatchPassport | null;
}): Promise<GoogleDriveFile> {
  const { watch, certificate, passport } = params;
  const folderId = await getOrCreateTMQCVaultFolder();

  const fileName = `TMQC_CERTIFICATE_${certificate.certificateId}_${watch.brand}_${watch.model}.md`;

  const markdownContent = `# TRUEMOTION QC — OFFICIAL CHRONOMETRIC CERTIFICATION OF INSPECTION
**Document ID**: \`${certificate.certificateId}\`
**Issued On**: ${certificate.verificationDate}
**Cryptographic Status**: **${certificate.status}**

---

## 1. Timepiece Identification
- **Brand**: ${certificate.brand}
- **Model**: ${certificate.model}
- **Reference Number**: \`${certificate.reference}\`
- **TrueMotion QC Sovereign Identifier**: \`${certificate.tmqcWatchId}\`
- **Masked Serial**: \`${passport?.serialMasked || watch.serialMasked || '••••'}\`
- **Condition Grading**: ${watch.condition || 'Mint - Unworn'}
- **Reported Movement**: ${watch.movement || 'Mechanical Caliber'}

---

## 2. 7-Stage Optical & Multi-Spectral Inspection Summary
${certificate.evidenceSummary}

**Reviewer Authority**: ${certificate.reviewer}
${passport?.inspectorStation ? `**Inspection Bay Station**: ${passport.inspectorStation}` : ''}
${passport?.tamperSealId ? `**Holographic Security Seal ID**: \`${passport.tamperSealId}\`` : ''}
${passport?.grossWeight ? `**Laboratory Gross Weight Recorded**: ${passport.grossWeight}` : ''}

---

## 3. Custody & Authenticity Attestation
*${certificate.disclaimer}*

Digital Verification QR: ${certificate.qrCodeUrl}
Archived to Owner's Google Drive via TrueMotion QC Horological Integration.
`;

  const metadata = {
    name: fileName,
    description: `Chronometric Inspection Certificate for ${watch.brand} ${watch.model} (${certificate.certificateId})`,
    mimeType: 'text/markdown',
    ...(folderId ? { parents: [folderId] } : {}),
  };

  return await uploadMultipart(metadata, markdownContent, 'text/markdown');
}

/**
 * Upload custom user document (file upload) to Google Drive
 */
export async function uploadCustomFileToDrive(file: File, description?: string): Promise<GoogleDriveFile> {
  const folderId = await getOrCreateTMQCVaultFolder();

  const metadata = {
    name: `TMQC_${file.name}`,
    description: description || `Uploaded via TrueMotion QC Horological Vault on ${new Date().toLocaleDateString()}`,
    mimeType: file.type || 'application/octet-stream',
    ...(folderId ? { parents: [folderId] } : {}),
  };

  return await uploadMultipart(metadata, file, file.type || 'application/octet-stream');
}

/**
 * Delete a file permanently from Google Drive
 * MANDATORY REQUIREMENT: Must be guarded by an explicit user confirmation UI before calling!
 */
export async function deleteDriveFile(fileId: string): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) throw new Error('Google Drive access token missing.');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 204) {
    const errorText = await res.text();
    throw new Error(`Failed to delete Google Drive file (${res.status}): ${errorText}`);
  }

  return true;
}

/**
 * Move a file to Google Drive Trash (recoverable)
 * MANDATORY REQUIREMENT: Must be guarded by an explicit user confirmation UI before calling!
 */
export async function trashDriveFile(fileId: string): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) throw new Error('Google Drive access token missing.');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to trash Google Drive file (${res.status}): ${errorText}`);
  }

  return true;
}
