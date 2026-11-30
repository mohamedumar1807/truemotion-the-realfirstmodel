import 'dotenv/config';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, limit } from 'firebase/firestore';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'TrueMotionQC#2026';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let passed = 0;
let failed = 0;

async function expectAllow(label: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    console.log(`  ✓ ALLOW: ${label}`);
    passed++;
  } catch (err: any) {
    console.error(`  ✗ FAIL (expected ALLOW): ${label} -> ${err?.code || err?.message}`);
    failed++;
  }
}

async function expectDeny(label: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    console.error(`  ✗ FAIL (expected DENY, but succeeded): ${label}`);
    failed++;
  } catch (err: any) {
    console.log(`  ✓ DENY:  ${label} (${err?.code || 'blocked'})`);
    passed++;
  }
}

async function main() {
  console.log(`Testing Firebase Auth & Firestore Permissions on project: ${firebaseConfig.projectId}\n`);

  // 1. Customer
  console.log('[1/5] Customer (customer@trustmart.demo)');
  const custCred = await signInWithEmailAndPassword(auth, 'customer@trustmart.demo', DEMO_PASSWORD);
  const custToken = await custCred.user.getIdTokenResult();
  console.log(`  Claim role: ${custToken.claims.role}`);
  await expectAllow('Read public Listed products', () =>
    getDocs(query(collection(db, 'products'), where('status', 'in', ['Listed', 'Verified', 'Sold']), limit(5)))
  );
  await expectAllow('Write own cart', () =>
    setDoc(doc(db, 'carts', custCred.user.uid), { userId: custCred.user.uid, watchIds: [] }, { merge: true })
  );
  await expectDeny('Escalate own role to admin', () =>
    updateDoc(doc(db, 'users', custCred.user.uid), { role: 'admin' })
  );
  await expectDeny('Read admin audit_logs', () =>
    getDocs(query(collection(db, 'audit_logs'), limit(1)))
  );
  await signOut(auth);

  // 2. Seller
  console.log('\n[2/5] Seller (seller@trustmart.demo)');
  const sellCred = await signInWithEmailAndPassword(auth, 'seller@trustmart.demo', DEMO_PASSWORD);
  const sellToken = await sellCred.user.getIdTokenResult();
  console.log(`  Claim role: ${sellToken.claims.role}`);
  await expectAllow('Read own seller_documents', () =>
    getDocs(query(collection(db, 'seller_documents'), where('uploadedBy', '==', sellCred.user.uid), limit(5)))
  );
  await expectDeny('Read admin audit_logs', () =>
    getDocs(query(collection(db, 'audit_logs'), limit(1)))
  );
  await signOut(auth);

  // 3. Admin
  console.log('\n[3/5] Admin (admin@trustmart.demo)');
  const admCred = await signInWithEmailAndPassword(auth, 'admin@trustmart.demo', DEMO_PASSWORD);
  const admToken = await admCred.user.getIdTokenResult();
  console.log(`  Claim role: ${admToken.claims.role}`);
  await expectAllow('Read audit_logs', () => getDocs(query(collection(db, 'audit_logs'), limit(5))));
  await expectAllow('Read all seller_documents', () => getDocs(query(collection(db, 'seller_documents'), limit(5))));
  await expectAllow('Read all investigation_cases', () => getDocs(query(collection(db, 'investigation_cases'), limit(5))));
  await expectDeny('Read customer private cart (privacy protection)', () =>
    getDoc(doc(db, 'carts', custCred.user.uid))
  );
  await expectDeny('Read customer private wishlist (privacy protection)', () =>
    getDoc(doc(db, 'wishlists', custCred.user.uid))
  );
  await expectDeny('Read customer private saved addresses (privacy protection)', () =>
    getDocs(query(collection(db, 'users', custCred.user.uid, 'addresses'), limit(1)))
  );
  await signOut(auth);

  // 4. Investigator
  console.log('\n[4/5] Investigator (investigator@trustmart.demo)');
  const invCred = await signInWithEmailAndPassword(auth, 'investigator@trustmart.demo', DEMO_PASSWORD);
  const invToken = await invCred.user.getIdTokenResult();
  console.log(`  Claim role: ${invToken.claims.role}`);
  await expectAllow('Read assigned investigation_cases', () =>
    getDocs(query(collection(db, 'investigation_cases'), where('assignedInvestigatorId', '==', invCred.user.uid), limit(5)))
  );
  await expectDeny('Read admin audit_logs', () => getDocs(query(collection(db, 'audit_logs'), limit(1))));
  await signOut(auth);

  // 5. AI Analyst
  console.log('\n[5/5] AI Analyst (ai@trustmart.demo)');
  const aiCred = await signInWithEmailAndPassword(auth, 'ai@trustmart.demo', DEMO_PASSWORD);
  const aiToken = await aiCred.user.getIdTokenResult();
  console.log(`  Claim role: ${aiToken.claims.role}`);
  await expectAllow('Read ai_verification_results', () =>
    getDocs(query(collection(db, 'ai_verification_results'), limit(5)))
  );
  await expectDeny('Read admin audit_logs', () => getDocs(query(collection(db, 'audit_logs'), limit(1))));
  await signOut(auth);

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Permission test error:', err);
  process.exit(1);
});

