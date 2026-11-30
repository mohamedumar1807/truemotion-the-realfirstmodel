import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { INITIAL_WATCHES, INITIAL_USERS } from './seed-data';

async function mirrorImage(
  supabase: ReturnType<typeof createClient>,
  bucket: 'product-media' | 'platform-assets',
  sourceUrl: string,
  objectPath: string
): Promise<string> {
  if (!sourceUrl || !sourceUrl.startsWith('http')) return sourceUrl;
  if (sourceUrl.includes(process.env.VITE_SUPABASE_URL || 'supabase.co')) return sourceUrl;

  const resp = await fetch(sourceUrl);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} fetching ${sourceUrl}`);
  }
  const buffer = Buffer.from(await resp.arrayBuffer());
  const contentType = resp.headers.get('content-type') || 'image/jpeg';

  const { error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    contentType,
    upsert: true,
  });
  if (error) {
    throw new Error(`Supabase upload failed (${bucket}/${objectPath}): ${error.message}`);
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return data.publicUrl;
}

async function main() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
  }

  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
  let uploadedCount = 0;

  console.log(`Uploading images for ${INITIAL_WATCHES.length} watches to Supabase product-media...`);
  const updatedWatches = [];

  for (const w of INITIAL_WATCHES) {
    const newImages: Record<string, string> = {};
    for (const [angle, url] of Object.entries(w.images || {})) {
      if (!url) continue;
      try {
        const publicUrl = await mirrorImage(
          supabase,
          'product-media',
          url,
          `watches/${w.watchId}/${angle}.jpg`
        );
        newImages[angle] = publicUrl;
        uploadedCount++;
        console.log(`  ✓ ${w.watchId}/${angle}.jpg`);
      } catch (err: any) {
        console.warn(`  ⚠ Skipped ${w.watchId}/${angle}: ${err?.message}`);
      }
    }
    const fallbackSupaUrl =
      newImages.front ||
      newImages.back ||
      Object.values(newImages).find((u) => u.includes('supabase.co')) ||
      '';
    for (const [angle, url] of Object.entries(w.images || {})) {
      if (url && !newImages[angle] && fallbackSupaUrl) {
        newImages[angle] = fallbackSupaUrl;
      }
    }
    updatedWatches.push({ ...w, images: newImages });
  }

  console.log(`\nUploading avatars for ${INITIAL_USERS.length} users to Supabase platform-assets...`);
  for (const u of INITIAL_USERS) {
    if (!u.avatar) continue;
    try {
      await mirrorImage(supabase, 'platform-assets', u.avatar, `avatars/${u.userId}.jpg`);
      uploadedCount++;
      console.log(`  ✓ avatars/${u.userId}.jpg`);
    } catch (err: any) {
      console.warn(`  ⚠ Skipped avatar ${u.userId}: ${err?.message}`);
    }
  }

  // Ensure platform-assets allows JSON for the live product catalog
  await supabase.storage.updateBucket('platform-assets', {
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/json'],
  });

  // Store the Supabase-backed catalog in platform-assets/seed/products.json
  const catalogJson = JSON.stringify(updatedWatches, null, 2);
  const { error: catErr } = await supabase.storage
    .from('platform-assets')
    .upload('seed/products.json', Buffer.from(catalogJson, 'utf8'), {
      contentType: 'application/json',
      upsert: true,
    });
  if (catErr) throw new Error(`Failed to upload seed/products.json: ${catErr.message}`);

  const { data: catPublic } = supabase.storage.from('platform-assets').getPublicUrl('seed/products.json');
  console.log(`\n✅ Uploaded ${uploadedCount} images + catalog to Supabase!`);
  console.log(`   Catalog URL: ${catPublic.publicUrl}`);
}

main().catch((err) => {
  console.error('❌ Upload failed:', err);
  process.exit(1);
});

