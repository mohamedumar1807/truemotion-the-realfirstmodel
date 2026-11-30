import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

function assertAdmin(auth: { uid: string; token: Record<string, unknown> } | undefined): string {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (auth.token.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }
  return auth.uid;
}

/**
 * Trusted Admin-only role assignment using Firebase Auth Custom Claims.
 */
export const assignPrivilegedRole = onCall(async (request) => {
  const adminUid = assertAdmin(request.auth);
  const { targetUid, role } = request.data as { targetUid?: string; role?: string };

  const allowedRoles = ['customer', 'seller', 'admin', 'investigator', 'ai_analyst'];
  if (!targetUid || !role || !allowedRoles.includes(role)) {
    throw new HttpsError('invalid-argument', 'Valid targetUid and role are required.');
  }

  await admin.auth().setCustomUserClaims(targetUid, { role });
  await db.collection('users').doc(targetUid).set(
    {
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await db.collection('audit_logs').add({
    userId: adminUid,
    action: 'ASSIGN_ROLE_CLAIM',
    entityType: 'User',
    entityId: targetUid,
    details: `Assigned custom claim role="${role}".`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, targetUid, role };
});

/**
 * Admin-only Seller KYC transition with 7-day target clock pause/resume.
 */
export const transitionSellerKyc = onCall(async (request) => {
  const adminUid = assertAdmin(request.auth);
  const { sellerId, newState, notes } = request.data as {
    sellerId?: string;
    newState?: 'Under Review' | 'Additional Information Requested' | 'Approved' | 'Rejected';
    notes?: string;
  };

  if (!sellerId || !newState) {
    throw new HttpsError('invalid-argument', 'sellerId and newState are required.');
  }

  const sellerRef = db.collection('sellers').doc(sellerId);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(sellerRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Seller not found.');
    }
    tx.update(sellerRef, {
      kycState: newState,
      verificationStatus:
        newState === 'Approved' ? 'Verified' : newState === 'Rejected' ? 'Rejected' : 'Pending',
      kycClockPaused: newState === 'Additional Information Requested',
      kycClockPausedReason: newState === 'Additional Information Requested' ? notes || '' : null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  await db.collection('audit_logs').add({
    userId: adminUid,
    action: 'SELLER_KYC_TRANSITION',
    entityType: 'Seller',
    entityId: sellerId,
    details: `Transitioned to ${newState}. ${notes || ''}`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, sellerId, newState };
});

/**
 * Admin-only Product Verification & Badge Assignment (transactional).
 */
export const approveProductAndGrantBadges = onCall(async (request) => {
  const adminUid = assertAdmin(request.auth);
  const { productId, badges, reason } = request.data as {
    productId?: string;
    badges?: string[];
    reason?: string;
  };

  if (!productId) {
    throw new HttpsError('invalid-argument', 'productId is required.');
  }

  const productRef = db.collection('products').doc(productId);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(productRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Product not found.');
    }
    tx.update(productRef, {
      status: 'Listed',
      verifiedAt: new Date().toISOString(),
      approvedBadges: badges || ['Listing Verified'],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  await db.collection('badge_history').add({
    productId,
    badges: badges || ['Listing Verified'],
    approvedBy: adminUid,
    reason: reason || 'Approved by Verification Admin',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection('audit_logs').add({
    userId: adminUid,
    action: 'PRODUCT_APPROVED_WITH_BADGES',
    entityType: 'Product',
    entityId: productId,
    details: `Approved listing and granted badges: ${(badges || ['Listing Verified']).join(', ')}`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, productId };
});

/**
 * Admin-only Final Complaint Resolution (Investigators cannot call this).
 */
export const executeFinalComplaintDecision = onCall(async (request) => {
  const adminUid = assertAdmin(request.auth);
  const { complaintId, decision, notes } = request.data as {
    complaintId?: string;
    decision?: string;
    notes?: string;
  };

  if (!complaintId || !decision) {
    throw new HttpsError('invalid-argument', 'complaintId and decision are required.');
  }

  await db.collection('complaints').doc(complaintId).update({
    status: 'Resolved',
    resolution: decision,
    resolutionNotes: notes || '',
    resolvedBy: adminUid,
    resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection('audit_logs').add({
    userId: adminUid,
    action: 'COMPLAINT_FINAL_DECISION',
    entityType: 'Complaint',
    entityId: complaintId,
    details: `Final Admin decision: ${decision}. ${notes || ''}`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, complaintId, decision };
});

