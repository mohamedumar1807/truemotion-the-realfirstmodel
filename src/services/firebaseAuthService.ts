import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { firebaseAuth, firestoreDb } from './firebaseClient';
import { User, UserRole } from '../types';

export interface RegisterParams {
  email: string;
  password: string;
  name: string;
  role: 'customer' | 'seller';
  businessName?: string;
  aadhaarNumber?: string;
  panNumber?: string;
}

/**
 * Mask an Aadhaar number for storage: "1234 5678 9012" → "XXXX XXXX 9012"
 * Only the last 4 digits are stored in Firestore.
 */
function maskAadhaar(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 12) return 'XXXX XXXX XXXX';
  return `XXXX XXXX ${digits.slice(-4)}`;
}

/**
 * Creates a fresh seller profile in Firestore.
 * Always creates / overwrites — seller accounts are independent of customer accounts.
 */
async function createSellerProfile(
  uid: string,
  name: string,
  businessName?: string,
  aadhaarNumber?: string,
  panNumber?: string
): Promise<void> {
  const sellerRef = doc(firestoreDb, 'sellers', uid);
  await setDoc(sellerRef, {
    sellerId: uid,
    userId: uid,
    businessName: businessName || name,
    address: '',
    aadhaarNumberMasked: aadhaarNumber ? maskAadhaar(aadhaarNumber) : '',
    panNumber: panNumber?.toUpperCase().trim() || '',
    payoutDetails: {
      bankName: 'Pending Setup',
      accountNumberMasked: '••••••••',
      routingOrIfsc: '',
      accountHolder: businessName || name,
    },
    verificationStatus: 'Pending',
    kycState: 'Submitted',
    kycTargetDays: 7,
    kycElapsedDays: 0,
    kycClockPaused: false,
    rating: 5.0,
    totalSales: 0,
    joinedDate: new Date().toISOString().split('T')[0],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Registers a new Customer or Seller via Firebase Authentication and provisions
 * their Firestore profile.
 *
 * Customer and Seller accounts are INDEPENDENT — no role merging.
 * If the same email already exists (e.g. a customer signing up as seller),
 * the user signs in and a fresh seller profile is created alongside the
 * existing user doc. The user doc's role is updated to reflect the new portal.
 *
 * Privileged roles (admin, investigator, ai_analyst) are strictly blocked.
 */
export async function registerUserWithFirebase(params: RegisterParams): Promise<User> {
  if (params.role !== 'customer' && params.role !== 'seller') {
    throw new Error('Public registration is restricted to Customer and Seller accounts.');
  }

  try {
    // Brand-new email: create Firebase Auth account + Firestore user doc
    const cred = await createUserWithEmailAndPassword(firebaseAuth, params.email, params.password);
    await updateProfile(cred.user, { displayName: params.name });
    await sendEmailVerification(cred.user);

    const userProfile: User = {
      userId: cred.user.uid,
      name: params.name,
      email: params.email,
      role: params.role,
      status: 'Active',
      emailVerified: cred.user.emailVerified,
      phoneVerified: false,
    };

    await setDoc(doc(firestoreDb, 'users', cred.user.uid), {
      ...userProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (params.role === 'seller') {
      await createSellerProfile(
        cred.user.uid,
        params.name,
        params.businessName,
        params.aadhaarNumber,
        params.panNumber
      );
    }

    return userProfile;
  } catch (err: any) {
    if (err?.code === 'auth/email-already-in-use') {
      throw new Error(
        'An account with this email already exists. Customer and Seller accounts are separate — please use a different email address to create a fresh account.'
      );
    }
    throw err;
  }
}

let pendingExpectedRole: UserRole | null = null;

export async function loginUserWithFirebase(
  email: string,
  password: string,
  expectedRole?: UserRole
): Promise<{ user: User; firebaseUser: FirebaseUser }> {
  pendingExpectedRole = expectedRole || null;
  try {
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const tokenResult = await cred.user.getIdTokenResult();
    const claimRole = tokenResult.claims.role as UserRole | undefined;

    const snap = await getDoc(doc(firestoreDb, 'users', cred.user.uid));
    const data = snap.exists() ? (snap.data() as Partial<User>) : {};

    if (data.status === 'Suspended') {
      await signOut(firebaseAuth);
      throw new Error('This account has been suspended. Contact TrueMotionQC Administration.');
    }

    const primaryRole = claimRole || data.role || 'customer';

    if (expectedRole && primaryRole !== expectedRole) {
      await signOut(firebaseAuth);
      throw new Error(
        `This account is registered as "${primaryRole}" and cannot sign in to the ${expectedRole} portal.`
      );
    }

    const resolvedUser: User = {
      userId: cred.user.uid,
      name: data.name || cred.user.displayName || email.split('@')[0],
      email: cred.user.email || email,
      role: primaryRole,
      adminSubRole: data.adminSubRole,
      status: data.status || 'Active',
      emailVerified: cred.user.emailVerified,
      phoneVerified: data.phoneVerified ?? false,
      mfaEnabled: data.mfaEnabled ?? false,
    };

    return { user: resolvedUser, firebaseUser: cred.user };
  } finally {
    pendingExpectedRole = null;
  }
}

export async function resetUserPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(firebaseAuth, email);
}

export async function logoutFirebaseUser(): Promise<void> {
  await signOut(firebaseAuth);
}

export function subscribeToFirebaseAuth(
  onUser: (user: User | null) => void
): () => void {
  return onAuthStateChanged(firebaseAuth, async (fbUser) => {
    if (!fbUser) {
      onUser(null);
      return;
    }
    try {
      const tokenResult = await fbUser.getIdTokenResult();
      const claimRole = tokenResult.claims.role as UserRole | undefined;
      let data: Partial<User> = {};
      try {
        const snap = await getDoc(doc(firestoreDb, 'users', fbUser.uid));
        if (snap.exists()) {
          data = snap.data() as Partial<User>;
        }
      } catch {
        // Keep session active using Firebase Auth claims/profile if Firestore read fails transiently
      }

      if (data.status === 'Suspended') {
        await signOut(firebaseAuth);
        onUser(null);
        return;
      }

      const primaryRole = claimRole || data.role || 'customer';
      if (pendingExpectedRole && primaryRole !== pendingExpectedRole) {
        return;
      }
      onUser({
        userId: fbUser.uid,
        name: data.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        email: fbUser.email || '',
        role: primaryRole,
        adminSubRole: data.adminSubRole,
        status: data.status || 'Active',
        emailVerified: fbUser.emailVerified,
        phoneVerified: data.phoneVerified ?? false,
        mfaEnabled: data.mfaEnabled ?? false,
      });
    } catch {
      onUser({
        userId: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        email: fbUser.email || '',
        role: 'customer',
        status: 'Active',
        emailVerified: fbUser.emailVerified,
        phoneVerified: false,
      });
    }
  });
}
