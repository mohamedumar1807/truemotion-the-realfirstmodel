import {
  User,
  Seller,
  Customer,
  Watch,
  VerificationRecord,
  EvidenceItem,
  VerificationCertificate,
  DigitalWatchPassport,
  ProofRecord,
  Order,
  Payment,
  Shipment,
  ChainOfCustodyEvent,
  Dispute,
  Notification,
  AuditLog,
  SellerDocument,
  AIVerificationResult,
  InvestigationCase,
  CustomerAddress,
} from '../types';

// All business data is persisted in Cloud Firestore and Supabase Storage.
// Seed data lives in scripts/seed-data.ts and is loaded via scripts/seed-all.ts.
export const INITIAL_USERS: User[] = [];
export const INITIAL_SELLERS: Seller[] = [];
export const INITIAL_CUSTOMERS: Customer[] = [];
export const INITIAL_WATCHES: Watch[] = [];
export const INITIAL_VERIFICATIONS: VerificationRecord[] = [];
export const INITIAL_CERTIFICATES: VerificationCertificate[] = [];
export const INITIAL_PASSPORTS: DigitalWatchPassport[] = [];
export const INITIAL_PROOF_RECORDS: ProofRecord[] = [];
export const INITIAL_ORDERS: Order[] = [];
export const INITIAL_PAYMENTS: Payment[] = [];
export const INITIAL_SHIPMENTS: Shipment[] = [];
export const INITIAL_EVIDENCE: EvidenceItem[] = [];
export const INITIAL_CHAIN_EVENTS: ChainOfCustodyEvent[] = [];
export const INITIAL_DISPUTES: Dispute[] = [];
export const INITIAL_NOTIFICATIONS: Notification[] = [];
export const INITIAL_AUDIT_LOGS: AuditLog[] = [];
export const INITIAL_SELLER_DOCUMENTS: SellerDocument[] = [];
export const INITIAL_AI_RESULTS: AIVerificationResult[] = [];
export const INITIAL_INVESTIGATION_CASES: InvestigationCase[] = [];
export const INITIAL_CUSTOMER_ADDRESSES: CustomerAddress[] = [];
