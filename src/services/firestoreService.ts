  import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  query,
  limit,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { firestoreDb } from './firebaseClient';
import {
  Watch,
  Seller,
  Order,
  Dispute,
  AuditLog,
  AIVerificationResult,
  InvestigationCase,
  SellerDocument,
  VerificationRecord,
  VerificationCertificate,
  DigitalWatchPassport,
  ProofRecord,
  Shipment,
  Notification,
  CustomerAddress,
  User,
} from '../types';

export async function fetchCollectionSafe<T>(
  collectionName: string,
  maxDocs = 100,
  orderField?: string
): Promise<T[]> {
  try {
    const colRef = collection(firestoreDb, collectionName);
    const q = orderField
      ? query(colRef, orderBy(orderField, 'desc'), limit(maxDocs))
      : query(colRef, limit(maxDocs));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    console.warn(`Firestore read skipped for ${collectionName}:`, err);
    return [];
  }
}

function stripUndefinedDeep<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (val !== null && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return val;
}

export async function saveProductToFirestore(product: Watch, ownerUid: string): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'products', product.watchId),
    {
      ...stripUndefinedDeep(product),
      ownerUid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveOrderToFirestore(
  order: Order,
  customerUid: string,
  sellerUid: string
): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'orders', order.orderId),
    {
      ...order,
      customerUid,
      sellerUid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveDisputeToFirestore(
  dispute: Dispute,
  customerUid: string,
  sellerUid: string
): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'complaints', dispute.disputeId),
    {
      ...dispute,
      customerUid,
      sellerUid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveSellerToFirestore(seller: Seller): Promise<void> {
  // Strip undefined fields because Firestore setDoc rejects undefined values
  const sanitized = Object.fromEntries(
    Object.entries(seller).filter(([, value]) => value !== undefined)
  );
  await setDoc(
    doc(firestoreDb, 'sellers', seller.sellerId),
    {
      ...sanitized,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveSellerDocToFirestore(
  document: SellerDocument,
  uploadedBy: string
): Promise<void> {
  await setDoc(doc(firestoreDb, 'seller_documents', document.docId), {
    ...document,
    uploadedBy,
    createdAt: serverTimestamp(),
  });
}

export async function saveAiResultToFirestore(result: AIVerificationResult): Promise<void> {
  await setDoc(doc(firestoreDb, 'ai_verification_results', result.resultId), {
    ...stripUndefinedDeep(result),
    createdAtServer: serverTimestamp(),
  });
}

export async function saveInvestigationCaseToFirestore(invCase: InvestigationCase): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'investigation_cases', invCase.caseId),
    {
      ...invCase,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function appendAuditLogToFirestore(log: AuditLog): Promise<void> {
  await addDoc(collection(firestoreDb, 'audit_logs'), {
    ...log,
    createdAt: serverTimestamp(),
  });
}

export async function updateCartInFirestore(userId: string, watchIds: string[]): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'carts', userId),
    {
      userId,
      watchIds,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function updateWishlistInFirestore(userId: string, watchIds: string[]): Promise<void> {
  await setDoc(
    doc(firestoreDb, 'wishlists', userId),
    {
      userId,
      watchIds,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function updateProductStatusInFirestore(
  watchId: string,
  patch: Partial<Watch>
): Promise<void> {
  await updateDoc(doc(firestoreDb, 'products', watchId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchPublicProductsSafe(maxDocs = 100): Promise<Watch[]> {
  try {
    const q = query(
      collection(firestoreDb, 'products'),
      where('status', 'in', ['Listed', 'Verified', 'Sold']),
      limit(maxDocs)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Watch);
  } catch (err) {
    console.warn('Public products read skipped:', err);
    return [];
  }
}

export async function fetchScopedCollectionSafe<T>(
  collectionName: string,
  field: string,
  value: string,
  maxDocs = 100
): Promise<T[]> {
  try {
    const q = query(
      collection(firestoreDb, collectionName),
      where(field, '==', value),
      limit(maxDocs)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    console.warn(`Scoped Firestore read skipped for ${collectionName}:`, err);
    return [];
  }
}

export async function fetchUserDocListSafe(
  collectionName: 'carts' | 'wishlists',
  userId: string
): Promise<string[]> {
  try {
    const snap = await getDoc(doc(firestoreDb, collectionName, userId));
    if (!snap.exists()) return [];
    const data = snap.data() as { watchIds?: string[] };
    return Array.isArray(data.watchIds) ? data.watchIds : [];
  } catch (err) {
    console.warn(`Firestore doc read skipped for ${collectionName}/${userId}:`, err);
    return [];
  }
}

export async function savePassportToFirestore(passport: DigitalWatchPassport): Promise<void> {
  await setDoc(doc(firestoreDb, 'passports', passport.passportId), {
    ...passport,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveCertificateToFirestore(cert: VerificationCertificate): Promise<void> {
  await setDoc(doc(firestoreDb, 'certificates', cert.certificateId), {
    ...cert,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveProofRecordToFirestore(proof: ProofRecord): Promise<void> {
  await setDoc(doc(firestoreDb, 'proof_records', proof.proofId), {
    ...proof,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveShipmentToFirestore(shipment: Shipment): Promise<void> {
  await setDoc(doc(firestoreDb, 'shipments', shipment.shipmentId), {
    ...shipment,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveNotificationToFirestore(notif: Notification): Promise<void> {
  await setDoc(doc(firestoreDb, 'notifications', notif.notificationId), {
    ...notif,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveCustomerAddressToFirestore(
  userId: string,
  addr: CustomerAddress
): Promise<void> {
  await setDoc(doc(firestoreDb, 'users', userId, 'addresses', addr.addressId), {
    ...addr,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function fetchCustomerAddressesSafe(userId: string): Promise<CustomerAddress[]> {
  try {
    const snap = await getDocs(collection(firestoreDb, 'users', userId, 'addresses'));
    return snap.docs.map((d) => d.data() as CustomerAddress);
  } catch (err) {
    console.warn('Customer addresses read skipped:', err);
    return [];
  }
}

export async function saveVerificationRecordToFirestore(record: VerificationRecord): Promise<void> {
  await setDoc(doc(firestoreDb, 'verifications', record.verificationId), {
    ...record,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveUserToFirestore(user: User): Promise<void> {
  await setDoc(doc(firestoreDb, 'users', user.userId), {
    ...user,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

