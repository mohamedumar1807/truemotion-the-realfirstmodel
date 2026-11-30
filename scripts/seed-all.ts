import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import admin from 'firebase-admin';
import { createClient } from '@supabase/supabase-js';
import {
  INITIAL_USERS,
  INITIAL_SELLERS,
  INITIAL_WATCHES,
  INITIAL_VERIFICATIONS,
  INITIAL_CERTIFICATES,
  INITIAL_PASSPORTS,
  INITIAL_PROOF_RECORDS,
  INITIAL_ORDERS,
  INITIAL_SHIPMENTS,
  INITIAL_DISPUTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SELLER_DOCUMENTS,
  INITIAL_AI_RESULTS,
  INITIAL_INVESTIGATION_CASES,
  INITIAL_CUSTOMER_ADDRESSES,
} from './seed-data';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'TrueMotionQC#2026';

function findServiceAccountPath(): string {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    return process.env.GOOGLE_APPLICATION_CREDENTIALS;
  }
  const root = process.cwd();
  const candidates = [
    'service-account.json',
    'serviceAccountKey.json',
    ...fs.readdirSync(root).filter((f) => f.endsWith('.json') && f.includes('firebase-adminsdk')),
  ];
  for (const file of candidates) {
    const full = path.resolve(root, file);
    if (fs.existsSync(full)) return full;
  }
  throw new Error(
    'Firebase service account JSON not found. Place service-account.json in the project root or set GOOGLE_APPLICATION_CREDENTIALS.'
  );
}

async function mirrorImageToSupabase(
  supabase: ReturnType<typeof createClient>,
  bucket: 'product-media' | 'platform-assets',
  sourceUrl: string,
  objectPath: string
): Promise<string> {
  if (!sourceUrl || !sourceUrl.startsWith('http')) return sourceUrl;
  if (sourceUrl.includes(process.env.VITE_SUPABASE_URL || 'supabase.co')) return sourceUrl;

  try {
    const resp = await fetch(sourceUrl);
    if (!resp.ok) return sourceUrl;
    const arrBuf = await resp.arrayBuffer();
    const buffer = Buffer.from(arrBuf);
    const contentType = resp.headers.get('content-type') || 'image/jpeg';

    const { error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
      contentType,
      upsert: true,
    });
    if (error) {
      console.warn(`Supabase upload warning (${bucket}/${objectPath}):`, error.message);
      return sourceUrl;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
    return data.publicUrl || sourceUrl;
  } catch (err: any) {
    console.warn(`Image mirror skipped for ${sourceUrl}:`, err?.message || err);
    return sourceUrl;
  }
}

async function main() {
  const saPath = findServiceAccountPath();
  const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  console.log(`Using Firebase service account for project: ${serviceAccount.project_id}`);

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    });
  }

  const fbAuth = admin.auth();
  const db = admin.firestore();

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
  }
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

  // 1. Provision 5 Firebase Auth demo users + custom claims + users/{uid}
  console.log('\n1. Provisioning Firebase Auth users & custom claims...');
  const roleUidMap: Record<string, string> = {};

  for (const u of INITIAL_USERS) {
    let userRecord: admin.auth.UserRecord;
    try {
      userRecord = await fbAuth.getUserByEmail(u.email);
      await fbAuth.updateUser(userRecord.uid, {
        displayName: u.name,
        emailVerified: true,
        password: DEMO_PASSWORD,
      });
    } catch {
      userRecord = await fbAuth.createUser({
        uid: u.userId,
        email: u.email,
        password: DEMO_PASSWORD,
        displayName: u.name,
        emailVerified: true,
      });
    }

    await fbAuth.setCustomUserClaims(userRecord.uid, { role: u.role });
    roleUidMap[u.role] = userRecord.uid;
    roleUidMap[u.userId] = userRecord.uid;

    const avatarUrl = u.avatar
      ? await mirrorImageToSupabase(supabase, 'platform-assets', u.avatar, `avatars/${userRecord.uid}.jpg`)
      : undefined;

    await db.collection('users').doc(userRecord.uid).set(
      {
        ...u,
        userId: userRecord.uid,
        avatar: avatarUrl || u.avatar || '',
        emailVerified: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    console.log(`   ✓ ${u.role.padEnd(12)} -> ${u.email} (uid: ${userRecord.uid})`);
  }

  const sellerUid = roleUidMap['seller'] || 'usr-seller-demo';
  const customerUid = roleUidMap['customer'] || 'usr-customer-demo';
  const investigatorUid = roleUidMap['investigator'] || 'usr-investigator-demo';

  // 2. Seed Sellers
  console.log('\n2. Seeding sellers...');
  for (const s of INITIAL_SELLERS) {
    await db.collection('sellers').doc(s.sellerId).set(
      {
        ...s,
        userId: sellerUid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
  console.log(`   ✓ ${INITIAL_SELLERS.length} sellers`);

  // 3. Seed Seller Documents (+ upload sample verification certificate JSON/txt to Supabase seller-documents)
  console.log('\n3. Seeding seller_documents + Supabase seller-documents...');
  for (const d of INITIAL_SELLER_DOCUMENTS) {
    const objPath = `seed/${d.sellerId}/${d.docId}.txt`;
    const sampleBuf = Buffer.from(
      `TrueMotionQC Seller KYC Document\nDocID: ${d.docId}\nType: ${d.docType}\nSeller: ${d.sellerId}\nStatus: ${d.status}\n`
    );
    const sha256 = crypto.createHash('sha256').update(sampleBuf).digest('hex');
    await supabase.storage.from('seller-documents').upload(objPath, sampleBuf, {
      contentType: 'text/plain',
      upsert: true,
    });
    const { data: signed } = await supabase.storage.from('seller-documents').createSignedUrl(objPath, 3600);

    await db.collection('seller_documents').doc(d.docId).set(
      {
        ...d,
        uploadedBy: sellerUid,
        storageBucket: 'seller-documents',
        storagePath: objPath,
        fileUrl: signed?.signedUrl || d.fileUrl,
        sha256Hash: `sha256:${sha256}`,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
  console.log(`   ✓ ${INITIAL_SELLER_DOCUMENTS.length} seller documents`);

  // 4. Seed Products + mirror watch images to Supabase product-media
  console.log('\n4. Seeding products & mirroring watch images to Supabase product-media...');
  for (const w of INITIAL_WATCHES) {
    const mirroredImages: Record<string, string> = {};
    for (const [angle, url] of Object.entries(w.images || {})) {
      if (url) {
        mirroredImages[angle] = await mirrorImageToSupabase(
          supabase,
          'product-media',
          url,
          `watches/${w.watchId}/${angle}.jpg`
        );
      }
    }
    await db.collection('products').doc(w.watchId).set(
      {
        ...w,
        images: mirroredImages,
        ownerUid: sellerUid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
  console.log(`   ✓ ${INITIAL_WATCHES.length} watches`);

  // 5. Seed Orders, Shipments, Complaints, Investigation Cases, AI Results
  console.log('\n5. Seeding orders, shipments, complaints, investigation_cases, ai_verification_results...');
  for (const o of INITIAL_ORDERS) {
    await db.collection('orders').doc(o.orderId).set(
      { ...o, customerUid, sellerUid, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );
  }
  for (const sh of INITIAL_SHIPMENTS) {
    await db.collection('shipments').doc(sh.shipmentId).set(
      { ...sh, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );
  }
  for (const c of INITIAL_DISPUTES) {
    await db.collection('complaints').doc(c.disputeId).set(
      { ...c, customerUid, sellerUid, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );
  }
  for (const inv of INITIAL_INVESTIGATION_CASES) {
    await db.collection('investigation_cases').doc(inv.caseId).set(
      {
        ...inv,
        assignedInvestigatorId: investigatorUid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
  for (const ai of INITIAL_AI_RESULTS) {
    await db.collection('ai_verification_results').doc(ai.resultId).set(
      { ...ai, createdAtServer: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );
  }

  // 6. Passports, Certificates, Proof Records, Verifications, Notifications, Audit Logs, Addresses
  console.log('\n6. Seeding passports, certificates, proof_records, verifications, notifications, audit_logs, addresses...');
  for (const p of INITIAL_PASSPORTS) {
    await db.collection('passports').doc(p.passportId).set(p, { merge: true });
  }
  for (const cert of INITIAL_CERTIFICATES) {
    await db.collection('certificates').doc(cert.certificateId).set(cert, { merge: true });
  }
  for (const pr of INITIAL_PROOF_RECORDS) {
    await db.collection('proof_records').doc(pr.proofId).set(pr, { merge: true });
  }
  for (const v of INITIAL_VERIFICATIONS) {
    await db.collection('verifications').doc(v.verificationId).set(v, { merge: true });
  }
  for (const n of INITIAL_NOTIFICATIONS) {
    await db.collection('notifications').doc(n.notificationId).set(n, { merge: true });
  }
  for (const log of INITIAL_AUDIT_LOGS) {
    await db.collection('audit_logs').doc(log.logId).set(log, { merge: true });
  }
  for (const addr of INITIAL_CUSTOMER_ADDRESSES) {
    await db.collection('users').doc(customerUid).collection('addresses').doc(addr.addressId).set(addr, { merge: true });
  }

  // 7. Reference collections: product_categories, badge_definitions, platform_settings
  const categories = ['Chronograph', 'Diver', 'Dress', 'GMT / Travel', 'Complications', 'Vintage'];
  for (const cat of categories) {
    const id = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await db.collection('product_categories').doc(id).set({ id, name: cat, active: true }, { merge: true });
  }

  const badges = [
    'Verified Seller',
    'Verified Authentic',
    'Evidence-Backed',
    'Quality Checked',
    'Serial Matched',
    'Tamper-Sealed',
  ];
  for (const b of badges) {
    const id = b.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await db.collection('badge_definitions').doc(id).set({ id, label: b, active: true }, { merge: true });
  }

  await db.collection('platform_settings').doc('global').set(
    {
      platformName: 'TrueMotionQC',
      kycTargetDays: 7,
      storageProvider: 'supabase',
      databaseProvider: 'firebase-firestore',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log('\n✅ Seed complete! Demo password for all 5 accounts:', DEMO_PASSWORD);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

