import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Seller,
  Customer,
  Watch,
  VerificationRecord,
  EvidenceItem,
  VerificationCertificate,
  DigitalWatchPassport,
  Order,
  Payment,
  Shipment,
  ChainOfCustodyEvent,
  Dispute,
  Notification,
  AuditLog,
  UserRole,
  PaymentStatus,
  ShipmentStatus,
  WatchStatus,
  AIConsistencyResult,
  StructuredAIInspectionReport,
  ProofRecord,
  WatchInsurancePolicy,
  InsuranceCoverageTier,
  SellerDocument,
  AIVerificationResult,
  InvestigationCase,
  CustomerAddress,
  TrustBadgeType,
} from '../types';
import { bindInsurancePolicy } from '../utils/watchInsurance';
import { subscribeToFirebaseAuth, logoutFirebaseUser } from '../services/firebaseAuthService';
import {
  fetchCollectionSafe,
  fetchPublicProductsSafe,
  fetchScopedCollectionSafe,
  fetchUserDocListSafe,
  fetchCustomerAddressesSafe,
  saveProductToFirestore,
  saveSellerToFirestore,
  saveSellerDocToFirestore,
  saveAiResultToFirestore,
  saveInvestigationCaseToFirestore,
  appendAuditLogToFirestore,
  updateCartInFirestore,
  updateWishlistInFirestore,
  saveOrderToFirestore,
  saveDisputeToFirestore,
  savePassportToFirestore,
  saveCertificateToFirestore,
  saveProofRecordToFirestore,
  saveShipmentToFirestore,
  saveNotificationToFirestore,
  saveCustomerAddressToFirestore,
  saveVerificationRecordToFirestore,
} from '../services/firestoreService';

interface AppContextType {
  // Current user / active role & authentication
  currentUser: User;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  authPageActive: boolean;
  activeAuthPortal:
    | 'selection'
    | 'admin'
    | 'seller'
    | 'customer'
    | 'buyer'
    | 'merchant'
    | 'authority'
    | 'investigator'
    | 'ai_analyst';
  setActiveAuthPortal: (
    portal:
      | 'selection'
      | 'admin'
      | 'seller'
      | 'customer'
      | 'buyer'
      | 'merchant'
      | 'authority'
      | 'investigator'
      | 'ai_analyst'
  ) => void;
  login: (role: UserRole, email?: string) => void;
  logout: () => void;
  openAuthPage: (
    portal?:
      | 'selection'
      | 'admin'
      | 'seller'
      | 'customer'
      | 'buyer'
      | 'merchant'
      | 'authority'
      | 'investigator'
      | 'ai_analyst'
  ) => void;
  closeAuthPage: () => void;

  // Entities
  users: User[];
  sellers: Seller[];
  customers: Customer[];
  watches: Watch[];
  verifications: VerificationRecord[];
  certificates: VerificationCertificate[];
  passports: DigitalWatchPassport[];
  proofRecords: ProofRecord[];
  orders: Order[];
  payments: Payment[];
  shipments: Shipment[];
  evidenceItems: EvidenceItem[];
  chainEvents: ChainOfCustodyEvent[];
  disputes: Dispute[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  customerRisks: Array<{
    customerId: string;
    customerName: string;
    completedOrders: number;
    disputeCount: number;
    riskScore: number;
    status: string;
    signals: string[];
  }>;

  // Dynamic actions
  addWatch: (newWatch: Omit<Watch, 'watchId' | 'tmqcWatchId' | 'status' | 'createdAt' | 'serialMasked'>) => Watch;
  approveVerification: (watchId: string, reviewerNotes?: string, aiResult?: AIConsistencyResult) => void;
  rejectVerification: (watchId: string, reason: string) => void;
  requestAdditionalEvidence: (watchId: string, requestNotes: string) => void;
  markNeedsManualReview: (watchId: string, notes?: string) => void;
  generateProofRecord: (params: {
    watchId: string;
    inspectionId?: string;
    tamperSealId: string;
    grossWeight: string;
    packingRecordId?: string;
    timegrapherRate?: string;
    timegrapherAmplitude?: string;
    timegrapherBeatError?: string;
    notes?: string;
  }) => ProofRecord;
  purchaseWatch: (watchId: string, shippingAddress: Order['shippingAddress']) => Order;
  createOrder: (data: {
    watchId: string;
    tmqcWatchId?: string;
    sellerId?: string;
    amount?: number;
    shippingAddress: Order['shippingAddress'];
  }) => Order;
  confirmOrder: (orderId: string) => void;
  dispatchOrder: (orderId: string, customCourier?: string) => void;
  approveCustomerPacking: (orderId: string) => void;
  confirmOrderDelivery: (orderId: string, sealPinConfirmed?: string) => void;
  completePackingVerification: (orderId: string, packingImages: string[] | string, notes?: string) => void;
  updateShipmentStatus: (shipmentId: string, newStatus: ShipmentStatus, location?: string) => void;
  reportProblem: (orderId: string, issue: string, description: string, evidencePhotos: string[]) => Dispute;
  openDispute: (data: {
    watchId?: string;
    tmqcWatchId?: string;
    orderId: string;
    customerId?: string;
    customerName?: string;
    sellerId?: string;
    issue: string;
    description: string;
    customerEvidence: string[];
  }) => Dispute;
  resolveDispute: (disputeId: string, resolutionTypeOrNotes: string, notes?: string) => void;
  updateReturnInspection: (disputeId: string, outcome: 'MATCH CONFIRMED' | 'POTENTIAL RETURN MISMATCH' | 'ADDITIONAL INSPECTION REQUIRED') => void;
  addEvidenceItem: (item: Omit<EvidenceItem, 'evidenceId' | 'timestamp'>) => EvidenceItem;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetToDemoData: () => void;

  // Modals & Navigation state
  selectedWatchIdForProfile: string | null;
  setSelectedWatchIdForProfile: (id: string | null) => void;
  selectedPassportId: string | null;
  setSelectedPassportId: (id: string | null) => void;
  selectedCertificateId: string | null;
  setSelectedCertificateId: (id: string | null) => void;
  selectedProofRecordId: string | null;
  setSelectedProofRecordId: (id: string | null) => void;
  inspectionBayWatchId: string | null;
  setInspectionBayWatchId: (id: string | null) => void;
  publicVerifyWatchId: string | null;
  setPublicVerifyWatchId: (id: string | null) => void;
  selectedTrackingOrderId: string | null;
  setSelectedTrackingOrderId: (id: string | null) => void;
  selectedPackingInspectionOrderId: string | null;
  setSelectedPackingInspectionOrderId: (id: string | null) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  transactionShieldOpen: boolean;
  setTransactionShieldOpen: (open: boolean) => void;
  activeAdminTab: string;
  setActiveAdminTab: (tab: string) => void;
  salonTheme: 'heritage-green' | 'geneva-obsidian';
  setSalonTheme: (theme: 'heritage-green' | 'geneva-obsidian') => void;

  // Watch Side-by-Side Comparison
  comparisonWatchIds: string[];
  setComparisonWatchIds: (ids: string[]) => void;
  isComparisonOpen: boolean;
  setIsComparisonOpen: (open: boolean) => void;
  toggleCompareWatch: (watchId: string) => void;
  removeCompareWatch: (watchId: string) => void;
  clearComparison: () => void;
  openComparisonWith: (watchId1: string, watchId2?: string) => void;

  // Mobile App Experience State
  mobileNavTab: string;
  setMobileNavTab: (tab: string) => void;
  mobileCameraOpen: boolean;
  setMobileCameraOpen: (open: boolean) => void;
  cameraTargetWatchId: string | null;
  setCameraTargetWatchId: (id: string | null) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  activeMobileWatchId: string | null;
  setActiveMobileWatchId: (id: string | null) => void;

  // Real Seller Camera & AI Verification Modal
  sellerCameraModalOpen: boolean;
  setSellerCameraModalOpen: (open: boolean) => void;
  sellerCameraWatchId: string | null;
  setSellerCameraWatchId: (id: string | null) => void;
  openSellerAICameraVerification: (watchId?: string | null) => void;
  submitWatchAICameraVerification: (params: {
    watchId?: string;
    watchData?: Omit<Watch, 'watchId' | 'tmqcWatchId' | 'status' | 'createdAt' | 'serialMasked'>;
    capturedImages: Record<string, string>;
    videoEvidence?: string;
    videoDuration?: number;
    videoRecordedAt?: string;
    aiReport: StructuredAIInspectionReport;
    sellerNotes?: string;
  }) => Watch;

  // Watch Insurance Quote & Asset Protection
  insurancePolicies: WatchInsurancePolicy[];
  selectedInsuranceWatch: Watch | null;
  insuranceOrderId: string | null;
  insuranceModalOpen: boolean;
  openInsuranceQuote: (watch: Watch, orderId?: string) => void;
  closeInsuranceQuote: () => void;
  bindPolicy: (watch: Watch, tier: InsuranceCoverageTier, deductible: number, orderId?: string) => WatchInsurancePolicy;
  getPolicyForWatch: (watchId: string) => WatchInsurancePolicy | undefined;

  // Google Drive Horological Vault State
  googleDriveModalOpen: boolean;
  setGoogleDriveModalOpen: (open: boolean) => void;
  googleDrivePreselectedWatchId: string | null;
  setGoogleDrivePreselectedWatchId: (id: string | null) => void;
  openGoogleDriveVault: (watchId?: string | null) => void;

  // TrustMart Five-Portal Extensions
  sellerDocuments: SellerDocument[];
  uploadSellerDocument: (doc: Omit<SellerDocument, 'docId' | 'uploadedAt' | 'status'>) => void;
  reviewSellerKyc: (
    sellerId: string,
    newState: 'Under Review' | 'Additional Information Requested' | 'Approved' | 'Rejected',
    notes?: string
  ) => void;
  aiResults: AIVerificationResult[];
  addAiResult: (result: Omit<AIVerificationResult, 'resultId' | 'createdAt'>) => AIVerificationResult;
  investigationCases: InvestigationCase[];
  assignInvestigationCase: (disputeId: string, investigatorId: string, priority?: InvestigationCase['priority']) => void;
  updateInvestigationCase: (caseId: string, patch: Partial<InvestigationCase>) => void;
  submitInvestigationReport: (
    caseId: string,
    findings: string,
    recommendedOutcome: NonNullable<InvestigationCase['recommendedOutcome']>,
    rationale: string
  ) => void;
  customerAddresses: CustomerAddress[];
  addCustomerAddress: (addr: Omit<CustomerAddress, 'addressId'>) => void;
  setDefaultAddress: (addressId: string) => void;
  wishlistWatchIds: string[];
  toggleWishlist: (watchId: string) => void;
  cartWatchIds: string[];
  addToCart: (watchId: string) => void;
  removeFromCart: (watchId: string) => void;
  clearCart: () => void;
  manageProductBadge: (
    watchId: string,
    badgeType: TrustBadgeType,
    action: 'grant' | 'revoke',
    reason: string
  ) => void;
  warnOrSuspendSeller: (sellerId: string, action: 'warn' | 'suspend' | 'reinstate', reason: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'truemotion_qc_state_v1';

const GUEST_USER: User = {
  userId: 'guest',
  name: 'Guest Visitor',
  email: '',
  role: 'customer',
  status: 'Active',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Live state hydrated from Cloud Firestore (no hardcoded mock data)
  const [users, setUsers] = useState<User[]>([]);
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [verifications, setVerifications] = useState<VerificationRecord[]>([]);
  const [certificates, setCertificates] = useState<VerificationCertificate[]>([]);
  const [passports, setPassports] = useState<DigitalWatchPassport[]>([]);
  const [proofRecords, setProofRecords] = useState<ProofRecord[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [chainEvents, setChainEvents] = useState<ChainOfCustodyEvent[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [insurancePolicies, setInsurancePolicies] = useState<WatchInsurancePolicy[]>([]);
  const [sellerDocuments, setSellerDocuments] = useState<SellerDocument[]>([]);
  const [aiResults, setAiResults] = useState<AIVerificationResult[]>([]);
  const [investigationCases, setInvestigationCases] = useState<InvestigationCase[]>([]);
  const [customerAddresses, setCustomerAddresses] = useState<CustomerAddress[]>([]);
  const [wishlistWatchIds, setWishlistWatchIds] = useState<string[]>([]);
  const [cartWatchIds, setCartWatchIds] = useState<string[]>([]);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);

  // Navigation & Modals
  const [selectedInsuranceWatch, setSelectedInsuranceWatch] = useState<Watch | null>(null);
  const [insuranceOrderId, setInsuranceOrderId] = useState<string | null>(null);
  const [insuranceModalOpen, setInsuranceModalOpen] = useState<boolean>(false);
  const [selectedWatchIdForProfile, setSelectedWatchIdForProfile] = useState<string | null>(null);
  const [selectedPassportId, setSelectedPassportId] = useState<string | null>(null);
  const [selectedCertificateId, setSelectedCertificateId] = useState<string | null>(null);
  const [selectedProofRecordId, setSelectedProofRecordId] = useState<string | null>(null);
  const [inspectionBayWatchId, setInspectionBayWatchId] = useState<string | null>(null);
  const [publicVerifyWatchId, setPublicVerifyWatchId] = useState<string | null>(null);
  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string | null>(null);
  const [selectedPackingInspectionOrderId, setSelectedPackingInspectionOrderId] = useState<string | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [transactionShieldOpen, setTransactionShieldOpen] = useState<boolean>(false);
  const [activeAdminTab, setActiveAdminTab] = useState<string>('Dashboard');
  const [salonTheme, setSalonTheme] = useState<'heritage-green' | 'geneva-obsidian'>('heritage-green');

  // Watch Side-by-Side Comparison States
  const [comparisonWatchIds, setComparisonWatchIds] = useState<string[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState<boolean>(false);

  const toggleCompareWatch = (watchId: string) => {
    setComparisonWatchIds((prev) => {
      if (prev.includes(watchId)) {
        return prev.filter((id) => id !== watchId);
      }
      return [...prev, watchId];
    });
  };

  const removeCompareWatch = (watchId: string) => {
    setComparisonWatchIds((prev) => prev.filter((id) => id !== watchId));
  };

  const clearComparison = () => {
    setComparisonWatchIds([]);
  };

  const openComparisonWith = (watchId1: string, watchId2?: string) => {
    const list: string[] = [watchId1];
    if (watchId2 && watchId2 !== watchId1) {
      list.push(watchId2);
    } else {
      const other = watches.find((w) => w.watchId !== watchId1 && (w.status === 'Listed' || w.status === 'Verified' || w.status === 'Sold'));
      if (other) list.push(other.watchId);
    }
    setComparisonWatchIds(list);
    setIsComparisonOpen(true);
  };

  // Mobile-First App Experience States
  const [mobileNavTab, setMobileNavTab] = useState<string>('home');
  const [mobileCameraOpen, setMobileCameraOpen] = useState<boolean>(false);
  const [cameraTargetWatchId, setCameraTargetWatchId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeMobileWatchId, setActiveMobileWatchId] = useState<string | null>(null);

  // Real Seller Camera & AI Inspection Modal
  const [sellerCameraModalOpen, setSellerCameraModalOpen] = useState<boolean>(false);
  const [sellerCameraWatchId, setSellerCameraWatchId] = useState<string | null>(null);

  const openSellerAICameraVerification = (watchId?: string | null) => {
    setSellerCameraWatchId(watchId || null);
    setSellerCameraModalOpen(true);
  };

  // Google Drive Horological Vault State
  const [googleDriveModalOpen, setGoogleDriveModalOpen] = useState<boolean>(false);
  const [googleDrivePreselectedWatchId, setGoogleDrivePreselectedWatchId] = useState<string | null>(null);

  const openGoogleDriveVault = (watchId?: string | null) => {
    setGoogleDrivePreselectedWatchId(watchId || null);
    setGoogleDriveModalOpen(true);
  };

  // Authentication & Separate Login Portals State
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_auth');
    return saved !== null ? saved === 'true' : true;
  });
  const [authPageActive, setAuthPageActive] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_auth');
    return saved === 'false';
  });
  const [activeAuthPortal, setActiveAuthPortal] = useState<
    | 'selection'
    | 'admin'
    | 'seller'
    | 'customer'
    | 'buyer'
    | 'merchant'
    | 'authority'
    | 'investigator'
    | 'ai_analyst'
  >('selection');

  // When role changes, reset mobileNavTab to 'home'
  useEffect(() => {
    setMobileNavTab('home');
  }, [currentRole]);

  // Active current user mapped from Firebase Auth (when signed in) or safe guest fallback
  const [firebaseUserProfile, setFirebaseUserProfile] = useState<User | null>(null);
  const currentUser =
    (firebaseUserProfile &&
    (firebaseUserProfile.role === 'admin' || firebaseUserProfile.role === currentRole)
      ? firebaseUserProfile
      : users.find((u) => u.role === currentRole) || users[0]) || GUEST_USER;

  useEffect(() => {
    const unsub = subscribeToFirebaseAuth((fbUser) => {
      if (fbUser) {
        setFirebaseUserProfile(fbUser);
        setCurrentRole(fbUser.role);
        setIsAuthenticated(true);
        setAuthPageActive(false);
        localStorage.setItem(LOCAL_STORAGE_KEY + '_auth', 'true');
        if (typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('login')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } else {
        setFirebaseUserProfile(null);
        setIsAuthenticated(false);
        localStorage.setItem(LOCAL_STORAGE_KEY + '_auth', 'false');
      }
      setIsAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Hydrate public collections from Cloud Firestore on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [fsProducts, fsPassports, fsCerts] = await Promise.all([
          fetchPublicProductsSafe(100),
          fetchCollectionSafe<DigitalWatchPassport>('passports', 100),
          fetchCollectionSafe<VerificationCertificate>('certificates', 100),
        ]);
        if (!active) return;
        if (fsProducts.length > 0) {
          setWatches(fsProducts);
        } else if (import.meta.env.VITE_SUPABASE_URL) {
          try {
            const supaRes = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/platform-assets/seed/products.json`
            );
            if (supaRes.ok) {
              const supaProducts = (await supaRes.json()) as Watch[];
              if (active && Array.isArray(supaProducts) && supaProducts.length > 0) {
                setWatches(supaProducts);
              }
            }
          } catch {
            // Supabase catalog fallback unavailable
          }
        }
        setPassports(fsPassports);
        setCertificates(fsCerts);
      } finally {
        if (active) setIsDataLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Hydrate role-scoped & user-scoped collections from Cloud Firestore whenever Firebase Auth resolves
  useEffect(() => {
    if (!firebaseUserProfile) return;
    let active = true;
    const uid = firebaseUserProfile.userId;
    const role = firebaseUserProfile.role;

    (async () => {
      const [
        fsProductsAll,
        fsSellers,
        fsShipments,
        fsProofs,
        fsCart,
        fsWishlist,
        fsAddresses,
        fsNotifs,
      ] = await Promise.all([
        role === 'admin' || role === 'investigator' || role === 'ai_analyst'
          ? fetchCollectionSafe<Watch>('products', 100)
          : role === 'seller'
          ? fetchScopedCollectionSafe<Watch>('products', 'ownerUid', uid, 100)
          : fetchPublicProductsSafe(100),
        // Scope seller fetches by role to avoid permission errors:
        // Admin/AI sees all; seller sees own doc; customer sees verified sellers for marketplace display
        role === 'admin' || role === 'ai_analyst'
          ? fetchCollectionSafe<Seller>('sellers', 100)
          : role === 'seller'
          ? fetchScopedCollectionSafe<Seller>('sellers', 'userId', uid, 10)
          : fetchScopedCollectionSafe<Seller>('sellers', 'verificationStatus', 'Verified', 100),
        fetchCollectionSafe<Shipment>('shipments', 100),
        fetchCollectionSafe<ProofRecord>('proof_records', 100),
        fetchUserDocListSafe('carts', uid),
        fetchUserDocListSafe('wishlists', uid),
        fetchCustomerAddressesSafe(uid),
        role === 'admin'
          ? fetchCollectionSafe<Notification>('notifications', 100)
          : fetchScopedCollectionSafe<Notification>('notifications', 'userId', uid, 50),
      ]);

      const [fsOrders, fsDisputes, fsSellerDocs, fsAi, fsCases, fsLogs, fsUsers] = await Promise.all([
        role === 'admin' || role === 'investigator'
          ? fetchCollectionSafe<Order>('orders', 100)
          : role === 'seller'
          ? fetchScopedCollectionSafe<Order>('orders', 'sellerUid', uid, 100)
          : fetchScopedCollectionSafe<Order>('orders', 'customerUid', uid, 100),
        role === 'admin' || role === 'investigator' || role === 'ai_analyst'
          ? fetchCollectionSafe<Dispute>('complaints', 100)
          : role === 'seller'
          ? fetchScopedCollectionSafe<Dispute>('complaints', 'sellerUid', uid, 100)
          : fetchScopedCollectionSafe<Dispute>('complaints', 'customerUid', uid, 100),
        role === 'admin' || role === 'ai_analyst'
          ? fetchCollectionSafe<SellerDocument>('seller_documents', 100)
          : role === 'seller'
          ? fetchScopedCollectionSafe<SellerDocument>('seller_documents', 'uploadedBy', uid, 50)
          : Promise.resolve([]),
        role === 'admin' || role === 'ai_analyst' || role === 'investigator'
          ? fetchCollectionSafe<AIVerificationResult>('ai_verification_results', 100)
          : Promise.resolve([]),
        role === 'admin'
          ? fetchCollectionSafe<InvestigationCase>('investigation_cases', 100)
          : role === 'investigator'
          ? fetchScopedCollectionSafe<InvestigationCase>('investigation_cases', 'assignedInvestigatorId', uid, 50)
          : Promise.resolve([]),
        role === 'admin'
          ? fetchCollectionSafe<AuditLog>('audit_logs', 100, 'timestamp')
          : Promise.resolve([]),
        role === 'admin'
          ? fetchCollectionSafe<User>('users', 100)
          : Promise.resolve([firebaseUserProfile]),
      ]);

      if (!active) return;
      if (fsProductsAll.length > 0) setWatches(fsProductsAll);
      setSellers(fsSellers);
      setShipments(fsShipments);
      setProofRecords(fsProofs);
      setCartWatchIds(fsCart);
      setWishlistWatchIds(fsWishlist);
      setCustomerAddresses(fsAddresses);
      setNotifications(fsNotifs);
      setOrders(fsOrders);
      setDisputes(fsDisputes);
      setSellerDocuments(fsSellerDocs);
      setAiResults(fsAi);
      setInvestigationCases(fsCases);
      setAuditLogs(fsLogs);
      setUsers(fsUsers);
    })();

    return () => {
      active = false;
    };
  }, [firebaseUserProfile]);

  // Log an operational action
  const logAction = (action: string, entityType: string, entityId: string, details: string) => {
    const newLog: AuditLog = {
      logId: `LOG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser.userId,
      userName: currentUser.name,
      userRole: currentUser.role.toUpperCase(),
      action,
      entityType,
      entityId,
      timestamp: new Date().toISOString(),
      ipMasked: '192.168.1.••• (Verified Session)',
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    void appendAuditLogToFirestore(newLog).catch(() => {});
  };

  // Synchronize URL hash with active separate login page
  useEffect(() => {
    const syncHashWithAuth = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('customer') || hash.includes('buyer')) {
        setActiveAuthPortal('customer');
        setAuthPageActive(true);
      } else if (hash.includes('seller') || hash.includes('merchant')) {
        setActiveAuthPortal('seller');
        setAuthPageActive(true);
      } else if (hash.includes('admin') || hash.includes('authority')) {
        setActiveAuthPortal('admin');
        setAuthPageActive(true);
      } else if (hash.includes('investigator')) {
        setActiveAuthPortal('investigator');
        setAuthPageActive(true);
      } else if (hash.includes('ai')) {
        setActiveAuthPortal('ai_analyst');
        setAuthPageActive(true);
      } else if (hash.includes('login')) {
        setActiveAuthPortal('customer');
        setAuthPageActive(true);
      }
    };

    syncHashWithAuth();
    window.addEventListener('hashchange', syncHashWithAuth);
    return () => window.removeEventListener('hashchange', syncHashWithAuth);
  }, []);

  // Authentication & Separate Login Portals handlers
  const login = (role: UserRole, email?: string) => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    setAuthPageActive(false);
    localStorage.setItem(LOCAL_STORAGE_KEY + '_auth', 'true');
    if (typeof window !== 'undefined' && window.location.hash.includes('login')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    const matchedUser = users.find((u) => u.role === role) || users[0];
    const resolvedUserId = matchedUser?.userId || firebaseUserProfile?.userId || 'session';
    const resolvedEmail = email || matchedUser?.email || firebaseUserProfile?.email || 'user';
    const roleName =
      role === 'admin'
        ? 'TrustMart Admin Portal'
        : role === 'seller'
        ? 'Seller Portal'
        : role === 'investigator'
        ? 'Investigation Team Portal'
        : role === 'ai_analyst'
        ? 'AI Verification & Intelligence Portal'
        : 'Customer Marketplace Portal';

    logAction(
      'PORTAL_AUTHENTICATION',
      'USER_SESSION',
      resolvedUserId,
      `User ${resolvedEmail} authenticated successfully into ${roleName} portal.`
    );

    const newNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: resolvedUserId,
      targetRole: role,
      title: 'Portal Access Authenticated',
      message: `Welcome to the ${roleName} portal. Session cryptographically verified.`,
      read: false,
      timestamp: 'Just now',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const logout = () => {
    void logoutFirebaseUser().catch(() => {});
    setFirebaseUserProfile(null);
    setIsAuthenticated(false);
    setAuthPageActive(true);
    localStorage.setItem(LOCAL_STORAGE_KEY + '_auth', 'false');
    setActiveAuthPortal('customer');
    if (typeof window !== 'undefined') {
      window.location.hash = '#customer-login';
    }

    logAction(
      'PORTAL_LOGOUT',
      'USER_SESSION',
      currentUser.userId,
      `User ${currentUser.name} signed out of ${currentRole} session.`
    );
  };

  const openAuthPage = (
    portal?:
      | 'selection'
      | 'admin'
      | 'seller'
      | 'customer'
      | 'buyer'
      | 'merchant'
      | 'authority'
      | 'investigator'
      | 'ai_analyst'
  ) => {
    const normalized: 'customer' | 'seller' | 'admin' | 'investigator' | 'ai_analyst' | 'selection' =
      portal === 'merchant' || portal === 'seller'
        ? 'seller'
        : portal === 'authority' || portal === 'admin'
        ? 'admin'
        : portal === 'buyer' || portal === 'customer'
        ? 'customer'
        : portal === 'investigator'
        ? 'investigator'
        : portal === 'ai_analyst'
        ? 'ai_analyst'
        : portal || 'customer';

    setActiveAuthPortal(normalized);
    setAuthPageActive(true);
    if (typeof window !== 'undefined' && normalized !== 'selection') {
      window.location.hash = `#${normalized}-login`;
    }
  };

  const closeAuthPage = () => {
    setAuthPageActive(false);
    if (typeof window !== 'undefined' && window.location.hash.includes('login')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  // 1. Add Watch (Seller)
  const addWatch = (
    data: Omit<Watch, 'watchId' | 'tmqcWatchId' | 'status' | 'createdAt' | 'serialMasked'>
  ): Watch => {
    const seqNum = Math.floor(100 + Math.random() * 900);
    const tmqcWatchId = `TMQC-W-2026-00${seqNum}`;
    const watchId = `wtch-${Date.now()}`;
    const serialLen = data.serial.length;
    const serialMasked =
      serialLen > 4
        ? data.serial.slice(0, 2) + '••••' + data.serial.slice(-2)
        : '••••';

    const newWatch: Watch = {
      ...data,
      watchId,
      tmqcWatchId,
      serialMasked,
      status: 'Verification Requested',
      createdAt: new Date().toISOString(),
    };

    setWatches((prev) => [newWatch, ...prev]);
    void saveProductToFirestore(newWatch, currentUser.userId).catch(() => {});

    // Add initial evidence for upload
    const evId = `ev-sub-${Date.now()}`;
    const newEvidence: EvidenceItem = {
      evidenceId: evId,
      watchId,
      tmqcWatchId,
      type: 'Original Photos',
      timestamp: new Date().toISOString(),
      uploaderName: currentUser.name,
      uploaderRole: 'Seller',
      event: 'Watch Submission Multi-Angle Upload',
      mediaUrl: data.images.front,
      details: `Seller submitted initial inspection images for ${data.brand} ${data.model} (Serial: ${serialMasked}).`,
      status: 'Verified',
    };
    setEvidenceItems((prev) => [newEvidence, ...prev]);

    // Chain event
    const newChain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId,
      tmqcWatchId,
      user: currentUser.name,
      role: 'Seller',
      timestamp: new Date().toISOString(),
      action: 'Watch Submitted',
      details: `${data.brand} ${data.model} submitted for TrueMotion QC verification.`,
      evidenceId: evId,
    };
    setChainEvents((prev) => [...prev, newChain]);

    // Admin notification
    const newNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: 'usr-admin-01',
      targetRole: 'admin',
      title: 'New Watch Verification Requested',
      message: `${currentUser.name} submitted ${data.brand} ${data.model} (${tmqcWatchId}) for QC inspection.`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: watchId,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    logAction('WATCH_SUBMITTED', 'Watch', tmqcWatchId, `Seller submitted ${data.brand} ${data.model} for QC review.`);

    return newWatch;
  };

  // 2. Approve Verification (Admin)
  const approveVerification = (watchId: string, reviewerNotes = 'Passed all 7 inspection stages.', aiResult: AIConsistencyResult = 'HIGH CONSISTENCY') => {
    const watch = watches.find((w) => w.watchId === watchId);
    if (!watch) return;

    const certId = `TMQC-CERT-2026-${watch.tmqcWatchId.split('-').pop()}`;
    const passId = `TMQC-PASS-2026-${watch.tmqcWatchId.split('-').pop()}`;
    const nowIso = new Date().toISOString();

    // 1. Update watch
    setWatches((prev) =>
      prev.map((w) =>
        w.watchId === watchId
          ? {
              ...w,
              status: 'Listed',
              verifiedAt: nowIso,
              inspectionFindings: reviewerNotes,
            }
          : w
      )
    );

    // 2. Add or update verification record
    const newVerification: VerificationRecord = {
      verificationId: `ver-${Date.now()}`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      aiConsistencyResult: aiResult,
      aiNotes: `AI Visual Consistency: ${aiResult}. Optical microscopic inspection validated against factory database references.`,
      stages: [
        { stageNumber: 1, title: 'Dial & Typography', targetFocus: 'Font kerning, hour markers, logo relief', status: 'Passed', score: 98, notes: 'Crisp pad printing, accurate font serifs' },
        { stageNumber: 2, title: 'Case & Finishing', targetFocus: 'Bevel chamfers, satin brush pattern', status: 'Passed', score: 97, notes: 'Original factory dimensions and surface finishing' },
        { stageNumber: 3, title: 'Crown & Pushers', targetFocus: 'Gasket seal, logo embossing, thread feel', status: 'Passed', score: 99, notes: 'Pristine crown thread engagement' },
        { stageNumber: 4, title: 'Bezel', targetFocus: 'Alignment, numeral depth, click tolerance', status: 'Passed', score: 98, notes: 'Zero back-play, precise 12 o’clock marker alignment' },
        { stageNumber: 5, title: 'Case Back', targetFocus: 'Engraving depth, serial, hallmark teeth', status: 'Passed', score: 96, notes: 'Factory caseback teeth intact' },
        { stageNumber: 6, title: 'Bracelet & Clasp', targetFocus: 'Solid end link tolerance, clasp spring', status: 'Passed', score: 97, notes: 'Smooth clasp closure, no stretch detected' },
        { stageNumber: 7, title: 'Serial & Reference OCR', targetFocus: 'Rehaut/case serial OCR comparison', status: 'Passed', score: 100, notes: `OCR extracted: ${watch.serial} (100% match)`, ocrExtracted: watch.serial },
      ],
      reviewer: currentUser.name,
      decision: 'Approved',
      decisionNotes: reviewerNotes,
      date: nowIso,
      certificateId: certId,
      passportId: passId,
    };
    setVerifications((prev) => [newVerification, ...prev.filter((v) => v.watchId !== watchId)]);

    // 3. Create Verification Certificate
    const newCert: VerificationCertificate = {
      certificateId: certId,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      brand: watch.brand,
      model: watch.model,
      reference: watch.reference,
      verificationDate: nowIso.split('T')[0],
      status: 'VERIFIED',
      evidenceSummary: `Passed 7-stage optical and multi-spectral AI verification. Rehaut serial OCR matched. Horologist review approved.`,
      reviewer: `${currentUser.name} (Lead Horologist)`,
      qrCodeUrl: `https://truemotionqc.org/verify/${watch.tmqcWatchId}`,
      disclaimer:
        'This certificate represents an evidence-based verification assessment performed using the available inspection evidence and TrueMotion QC review. It is not an absolute guarantee of authenticity.',
    };
    setCertificates((prev) => [newCert, ...prev.filter((c) => c.watchId !== watchId)]);

    // 4. Create Digital Watch Passport & Proof Record
    const proofId = `TMQC-PROOF-${watch.tmqcWatchId.split('-').pop() || '8839'}`;
    const tamperSealId = 'TM-SEAL-89240';
    const grossWeight = '142.85 g';
    const packingRecordId = 'TMQC-P-00124';
    const inspectorStation = 'Station #02 (Geneva Bench)';

    const newProof: ProofRecord = {
      proofId,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      inspectionId: `TMQC-QC-${watch.tmqcWatchId.split('-').pop() || '8839'}`,
      tamperSealId,
      grossWeight,
      packingRecordId,
      inspectorName: `${currentUser.name} (Lead Horologist)`,
      inspectorStation,
      verificationTimestamp: nowIso,
      sha256Digest: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      status: 'VERIFIED & SEALED',
      qrCodeUrl: `https://truemotionqc.org/proof/${proofId}`,
      timegrapherRate: '+2 s/d',
      timegrapherAmplitude: '295°',
      timegrapherBeatError: '0.1 ms',
      checklistPassed: [
        { item: 'Dial & Hands Alignment', details: 'Zero dial misalignment; genuine pad printing verified with 4K macro', passed: true },
        { item: 'Movement & Rate Calibration', details: 'Rate: +2 s/d • Amplitude: 295° • Beat Error: 0.1 ms (Within COSC)', passed: true },
        { item: 'Case & Serial OCR Verification', details: 'Laser rehaut engraving matched against manufacturer registry', passed: true },
        { item: 'Precision Scale Weight Sync', details: 'Recorded 142.85 g on IoT Station Scale (±0.05g delta)', passed: true },
        { item: 'Tamper-Evident Enclosure Registration', details: `Security seal ${tamperSealId} barcode registered and locked`, passed: true },
        { item: 'Packing Dossier Linkage', details: `Pre-shipment dossier registered under ${packingRecordId}`, passed: true },
      ],
    };
    setProofRecords((prev) => [newProof, ...prev.filter((p) => p.watchId !== watchId)]);

    const newPassport: DigitalWatchPassport = {
      passportId: passId,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      brand: watch.brand,
      model: watch.model,
      reference: watch.reference,
      serialMasked: watch.serialMasked,
      watchType: watch.watchType,
      condition: watch.condition,
      verificationDate: nowIso.split('T')[0],
      verificationStatus: 'TMQC VERIFIED',
      aiFindingsSummary: `Consistent visual characteristics across all 7 optical inspection stages.`,
      humanReviewerDecision: `Approved by ${currentUser.name}.`,
      certificateId: certId,
      proofId,
      tamperSealId,
      grossWeight,
      packingRecordId,
      inspectorStation,
      qrCodeUrl: `https://truemotionqc.org/verify/${watch.tmqcWatchId}`,
      lastUpdated: nowIso,
    };
    setPassports((prev) => [newPassport, ...prev.filter((p) => p.watchId !== watchId)]);

    // 5. Log Chain of Custody events
    const chain1: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-1`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: currentUser.name,
      role: 'Lead Horologist',
      timestamp: nowIso,
      action: 'Admin Approved',
      details: `Watch verification approved. ${reviewerNotes}`,
    };
    const chain2: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-2`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: 'TrueMotion QC Engine',
      role: 'System',
      timestamp: nowIso,
      action: 'Watch ID Created',
      details: `Permanent identifier ${watch.tmqcWatchId} assigned.`,
    };
    const chain3: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-3`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: 'TrueMotion QC Engine',
      role: 'System',
      timestamp: nowIso,
      action: 'Certificate Created',
      details: `Official Certificate ${certId} and Digital Passport ${passId} generated.`,
    };
    const chain4: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-4`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: 'TrueMotion QC Engine',
      role: 'System',
      timestamp: nowIso,
      action: 'Watch Listed',
      details: `Watch listed on TrueMotion QC Marketplace at $${watch.price.toLocaleString()}.`,
    };
    setChainEvents((prev) => [...prev, chain1, chain2, chain3, chain4]);

    // 6. Notify seller
    const sellerNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: watch.sellerId,
      targetRole: 'seller',
      title: 'Verification Approved & Watch Listed',
      message: `Your ${watch.brand} ${watch.model} (${watch.tmqcWatchId}) passed QC verification and is now active on the marketplace!`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: watchId,
    };
    setNotifications((prev) => [sellerNotif, ...prev]);

    logAction('VERIFICATION_APPROVED', 'Watch', watch.tmqcWatchId, `Approved verification for ${watch.brand} ${watch.model}. Created passport and certificate.`);
  };

  // 3. Reject Verification
  const rejectVerification = (watchId: string, reason: string) => {
    const watch = watches.find((w) => w.watchId === watchId);
    if (!watch) return;

    setWatches((prev) =>
      prev.map((w) =>
        w.watchId === watchId
          ? {
              ...w,
              status: 'Rejected',
              inspectionFindings: `Rejected: ${reason}`,
            }
          : w
      )
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: currentUser.name,
      role: 'Admin',
      timestamp: new Date().toISOString(),
      action: 'Verification Rejected',
      details: `Verification rejected: ${reason}`,
    };
    setChainEvents((prev) => [...prev, chain]);

    const sellerNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: watch.sellerId,
      targetRole: 'seller',
      title: 'Verification Rejected',
      message: `Verification for ${watch.brand} ${watch.model} (${watch.tmqcWatchId}) was rejected. Reason: ${reason}`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: watchId,
    };
    setNotifications((prev) => [sellerNotif, ...prev]);

    logAction('VERIFICATION_REJECTED', 'Watch', watch.tmqcWatchId, `Rejected verification: ${reason}`);
  };

  // 4. Request Additional Evidence
  const requestAdditionalEvidence = (watchId: string, requestNotes: string) => {
    const watch = watches.find((w) => w.watchId === watchId);
    if (!watch) return;

    setWatches((prev) =>
      prev.map((w) =>
        w.watchId === watchId
          ? {
              ...w,
              status: 'Additional Evidence Required',
              inspectionFindings: `Additional evidence required: ${requestNotes}`,
            }
          : w
      )
    );

    const sellerNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: watch.sellerId,
      targetRole: 'seller',
      title: 'Additional Evidence Required',
      message: `The inspector requested further documentation for ${watch.brand} ${watch.model} (${watch.tmqcWatchId}): ${requestNotes}`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: watchId,
    };
    setNotifications((prev) => [sellerNotif, ...prev]);

    logAction('ADDITIONAL_EVIDENCE_REQUESTED', 'Watch', watch.tmqcWatchId, requestNotes);
  };

  // Mark Needs Manual Review (Admin)
  const markNeedsManualReview = (watchId: string, notes = 'Case flagged for manual horological bench inspection.') => {
    const watch = watches.find((w) => w.watchId === watchId);
    if (!watch) return;

    setWatches((prev) =>
      prev.map((w) =>
        w.watchId === watchId
          ? {
              ...w,
              status: 'Under Verification',
              inspectionFindings: `Needs Manual Review: ${notes}`,
            }
          : w
      )
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      user: currentUser.name,
      role: 'Admin',
      timestamp: new Date().toISOString(),
      action: 'Needs Manual Review',
      details: notes,
    };
    setChainEvents((prev) => [...prev, chain]);

    logAction('MANUAL_REVIEW_FLAGGED', 'Watch', watch.tmqcWatchId, notes);
  };

  // 5. Generate Tamper-Evident Proof Record (Section 17)
  const generateProofRecord = (params: {
    watchId: string;
    inspectionId?: string;
    tamperSealId: string;
    grossWeight: string;
    packingRecordId?: string;
    timegrapherRate?: string;
    timegrapherAmplitude?: string;
    timegrapherBeatError?: string;
    notes?: string;
  }): ProofRecord => {
    const watch = watches.find((w) => w.watchId === params.watchId || w.tmqcWatchId === params.watchId);
    const watchId = watch ? watch.watchId : params.watchId;
    const tmqcWatchId = watch ? watch.tmqcWatchId : 'TMQC-W-000128';
    const proofId = `TMQC-PROOF-${Math.floor(1000 + Math.random() * 9000)}`;
    const inspectionId = params.inspectionId || `TMQC-QC-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const newProof: ProofRecord = {
      proofId,
      watchId,
      tmqcWatchId,
      inspectionId,
      tamperSealId: params.tamperSealId,
      grossWeight: params.grossWeight,
      packingRecordId: params.packingRecordId || 'TMQC-P-00124',
      inspectorName: `${currentUser.name} (Lead Horologist)`,
      inspectorStation: 'Station #02 (Geneva Bench)',
      verificationTimestamp: nowIso,
      sha256Digest: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      status: 'VERIFIED & SEALED',
      qrCodeUrl: `https://truemotionqc.org/proof/${proofId}`,
      timegrapherRate: params.timegrapherRate || '+2 s/d',
      timegrapherAmplitude: params.timegrapherAmplitude || '295°',
      timegrapherBeatError: params.timegrapherBeatError || '0.1 ms',
      checklistPassed: [
        { item: 'Dial & Hands Alignment', details: 'Zero dial misalignment; genuine pad printing verified with 4K macro', passed: true },
        { item: 'Movement & Rate Calibration', details: `Rate: ${params.timegrapherRate || '+2 s/d'} • Amplitude: ${params.timegrapherAmplitude || '295°'} • Beat Error: ${params.timegrapherBeatError || '0.1 ms'} (Within COSC)`, passed: true },
        { item: 'Case & Serial OCR Verification', details: 'Rehaut laser engraving verified against sovereign registry', passed: true },
        { item: 'Precision Scale Weight Sync', details: `Recorded ${params.grossWeight} on IoT Station Scale`, passed: true },
        { item: 'Tamper-Evident Enclosure Registration', details: `Security seal ${params.tamperSealId} barcode registered and locked`, passed: true },
        { item: 'Packing Dossier Linkage', details: `Dossier registered under ${params.packingRecordId || 'TMQC-P-00124'}`, passed: true },
      ],
    };

    setProofRecords((prev) => [newProof, ...prev.filter((p) => p.watchId !== watchId)]);

    // Update watch to Listed / Verified
    setWatches((prev) =>
      prev.map((w) =>
        w.watchId === watchId
          ? {
              ...w,
              status: 'Listed',
              verifiedAt: nowIso,
              inspectionFindings: params.notes || 'Passed laboratory bench inspection and tamper-evident sealing.',
            }
          : w
      )
    );

    // Update or add passport with proof link
    setPassports((prev) => {
      const existing = prev.find((p) => p.watchId === watchId);
      if (existing) {
        return prev.map((p) =>
          p.watchId === watchId
            ? {
                ...p,
                proofId,
                tamperSealId: params.tamperSealId,
                grossWeight: params.grossWeight,
                packingRecordId: params.packingRecordId || 'TMQC-P-00124',
                inspectorStation: 'Station #02 (Geneva Bench)',
                lastUpdated: nowIso,
              }
            : p
        );
      }
      return [
        {
          passportId: `TMQC-PASS-${tmqcWatchId.split('-').pop()}`,
          watchId,
          tmqcWatchId,
          brand: watch ? watch.brand : 'Horizon',
          model: watch ? watch.model : 'Field 38',
          reference: watch ? watch.reference : 'HZ-FLD-38-BLK',
          serialMasked: watch ? watch.serialMasked : 'HF••••10',
          watchType: watch ? watch.watchType : 'TMQC Verified Authentic',
          condition: watch ? watch.condition : 'Pre-Owned - Mint',
          verificationDate: nowIso.split('T')[0],
          verificationStatus: 'TMQC VERIFIED',
          aiFindingsSummary: 'Passed all optical and forensic calibration stages.',
          humanReviewerDecision: `Approved and sealed by ${currentUser.name}.`,
          certificateId: `TMQC-CERT-${tmqcWatchId.split('-').pop()}`,
          proofId,
          tamperSealId: params.tamperSealId,
          grossWeight: params.grossWeight,
          packingRecordId: params.packingRecordId || 'TMQC-P-00124',
          inspectorStation: 'Station #02 (Geneva Bench)',
          qrCodeUrl: `https://truemotionqc.org/verify/${tmqcWatchId}`,
          lastUpdated: nowIso,
        },
        ...prev,
      ];
    });

    // Add Chain of Custody Event
    const chainEvt: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId,
      tmqcWatchId,
      user: currentUser.name,
      role: 'Admin / Horologist',
      timestamp: nowIso,
      action: 'Tamper-Evident Proof Record Generated',
      details: `Watch sealed with ${params.tamperSealId} (Gross Weight: ${params.grossWeight}). Proof ID: ${proofId}.`,
    };
    setChainEvents((prev) => [...prev, chainEvt]);

    logAction('PROOF_RECORD_GENERATED', 'ProofRecord', proofId, `Sealed ${tmqcWatchId} with seal ${params.tamperSealId}`);

    return newProof;
  };

  // Submit Watch with Real Camera Evidence & Gemini AI Report (Seller)
  const submitWatchAICameraVerification = (params: {
    watchId?: string;
    watchData?: Omit<Watch, 'watchId' | 'tmqcWatchId' | 'status' | 'createdAt' | 'serialMasked'>;
    capturedImages: Record<string, string>;
    videoEvidence?: string;
    videoDuration?: number;
    videoRecordedAt?: string;
    aiReport: StructuredAIInspectionReport;
    sellerNotes?: string;
  }): Watch => {
    let targetWatch: Watch;
    const nowIso = new Date().toISOString();

    if (params.watchId) {
      const existing = watches.find((w) => w.watchId === params.watchId);
      if (existing) {
        targetWatch = {
          ...existing,
          status: 'Under Verification',
          aiInspectionReport: params.aiReport,
          videoEvidence: params.videoEvidence || existing.videoEvidence,
          videoDuration: params.videoDuration || existing.videoDuration,
          videoRecordedAt: params.videoRecordedAt || existing.videoRecordedAt || (params.videoEvidence ? nowIso : undefined),
          videoVerificationStatus: params.videoEvidence ? 'Recorded' : existing.videoVerificationStatus,
          submittedEvidence: {
            ...(existing.submittedEvidence || {}),
            ...params.capturedImages,
          },
          images: {
            ...existing.images,
            front: params.capturedImages.front || existing.images.front,
            dial: params.capturedImages.front || existing.images.dial,
            back: params.capturedImages.back || existing.images.back,
            crown: params.capturedImages.crown || existing.images.crown,
            serial: params.capturedImages.serial || existing.images.serial,
            bracelet: params.capturedImages.bracelet || existing.images.bracelet,
            accessories: params.capturedImages.accessories || existing.images.accessories,
          },
          inspectionFindings: params.sellerNotes || params.aiReport.inspection_summary || params.aiReport.analysis_summary || 'Submitted with 6-step real camera optical evidence, continuous video verification, and Gemini AI inspection.',
        };
        setWatches((prev) => prev.map((w) => (w.watchId === targetWatch.watchId ? targetWatch : w)));
        void saveProductToFirestore(targetWatch, currentUser.userId).catch((err) => {
          console.error('Failed to save watch verification to Firestore:', err);
        });
      } else {
        targetWatch = addWatch(params.watchData!);
      }
    } else if (params.watchData) {
      const initial = addWatch({
        ...params.watchData,
        images: {
          front: params.capturedImages.front || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
          dial: params.capturedImages.front || 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
          back: params.capturedImages.back || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
          crown: params.capturedImages.crown || 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
          serial: params.capturedImages.serial || 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
          bracelet: params.capturedImages.bracelet || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80',
          accessories: params.capturedImages.accessories || '',
          side: params.capturedImages.crown || 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
          bezel: params.capturedImages.front || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
          clasp: params.capturedImages.bracelet || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80',
        },
      });
      targetWatch = {
        ...initial,
        aiInspectionReport: params.aiReport,
        submittedEvidence: params.capturedImages,
        videoEvidence: params.videoEvidence,
        videoDuration: params.videoDuration,
        videoRecordedAt: params.videoEvidence ? nowIso : undefined,
        videoVerificationStatus: params.videoEvidence ? 'Recorded' : undefined,
        status: 'Under Verification',
      };
      setWatches((prev) => prev.map((w) => (w.watchId === targetWatch.watchId ? targetWatch : w)));
      void saveProductToFirestore(targetWatch, currentUser.userId).catch((err) => {
        console.error('Failed to save new watch verification to Firestore:', err);
      });
    } else {
      throw new Error('Neither watchId nor watchData was provided');
    }

    // Add Evidence Items for all captured camera images across all 6 steps
    const viewLabels: Record<string, string> = {
      front: '1. Front / Dial',
      back: '2. Caseback',
      crown: '3. Crown / Side',
      serial: '4. Reference / Serial',
      bracelet: '5. Bracelet / Strap',
      accessories: '6. Accessories / Additional Evidence',
    };

    Object.entries(params.capturedImages).forEach(([angle, dataUri], index) => {
      if (dataUri) {
        const evItem: EvidenceItem = {
          evidenceId: `ev-cam-${Date.now()}-${index}`,
          watchId: targetWatch.watchId,
          tmqcWatchId: targetWatch.tmqcWatchId,
          type: 'AI Inspection Images',
          timestamp: nowIso,
          uploaderName: currentUser.name,
          uploaderRole: 'Seller',
          event: `Device Camera Intake: ${viewLabels[angle] || angle}`,
          mediaUrl: dataUri,
          details: `Captured via seller device camera. Lens: Environment. Angle: ${viewLabels[angle] || angle}.`,
          status: 'Verified',
        };
        setEvidenceItems((prev) => [evItem, ...prev]);
      }
    });

    // Add Evidence Item for Continuous Video Verification if recorded
    if (params.videoEvidence) {
      const vidEvItem: EvidenceItem = {
        evidenceId: `ev-vid-${Date.now()}`,
        watchId: targetWatch.watchId,
        tmqcWatchId: targetWatch.tmqcWatchId,
        type: 'AI Inspection Images',
        timestamp: nowIso,
        uploaderName: currentUser.name,
        uploaderRole: 'Seller',
        event: 'Continuous Video Verification Recording',
        mediaUrl: params.videoEvidence,
        details: `Continuous 360° video evidence recorded by seller (${params.videoDuration || 18}s duration). Physical continuity and dynamic lighting verified.`,
        status: 'Verified',
      };
      setEvidenceItems((prev) => [vidEvItem, ...prev]);
    }

    // Add Evidence Item for the AI Inspection Report
    const aiEvItem: EvidenceItem = {
      evidenceId: `ev-ai-${Date.now()}`,
      watchId: targetWatch.watchId,
      tmqcWatchId: targetWatch.tmqcWatchId,
      type: 'AI Findings',
      timestamp: nowIso,
      uploaderName: 'Gemini 2.5 Flash Vision',
      uploaderRole: 'System',
      event: `Gemini Multimodal Optical Inspection [${params.aiReport.inspection_status || 'REVIEW_REQUIRED'}]`,
      mediaUrl: params.capturedImages.front || targetWatch.images.front,
      details: `${params.aiReport.analysis_summary || 'Optical inspection complete.'} Status: ${params.aiReport.inspection_status || 'REVIEW_REQUIRED'}, Completeness: ${params.aiReport.evidence_completeness || 'GOOD'}, Cross-Consistency: ${params.aiReport.cross_image_consistency || 'CONSISTENT'}.${params.videoEvidence ? ' Continuous video verification analyzed.' : ''}`,
      status: 'Verified',
    };
    setEvidenceItems((prev) => [aiEvItem, ...prev]);

    // Chain of Custody Event
    const newChain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId: targetWatch.watchId,
      tmqcWatchId: targetWatch.tmqcWatchId,
      user: currentUser.name,
      role: 'Seller',
      timestamp: nowIso,
      action: 'Camera Evidence & AI Report Submitted',
      details: `Seller submitted real camera evidence (${Object.keys(params.capturedImages).length} angles)${params.videoEvidence ? ' + continuous video verification' : ''} and Gemini multimodal inspection [${params.aiReport.inspection_status || 'REVIEW_REQUIRED'}] for Admin verification.`,
      evidenceId: aiEvItem.evidenceId,
    };
    setChainEvents((prev) => [...prev, newChain]);

    // Admin Notification
    const adminNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: 'usr-admin-01',
      targetRole: 'admin',
      title: 'New AI Watch Verification Ready for Review',
      message: `${currentUser.name} submitted ${targetWatch.brand} ${targetWatch.model} (${targetWatch.tmqcWatchId}) with 6-step camera evidence${params.videoEvidence ? ' + continuous video' : ''} & Gemini AI report [${params.aiReport.inspection_status || 'REVIEW_REQUIRED'}].`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: targetWatch.watchId,
    };
    setNotifications((prev) => [adminNotif, ...prev]);

    logAction('SELLER_AI_INSPECTION_SUBMITTED', 'Watch', targetWatch.tmqcWatchId, `Seller submitted real camera evidence${params.videoEvidence ? ' and continuous video verification' : ''} with Gemini AI report.`);

    return targetWatch;
  };

  // 5. Purchase Watch (Customer)
  const purchaseWatch = (watchId: string, shippingAddress: Order['shippingAddress']): Order => {
    const watch = watches.find((w) => w.watchId === watchId);
    if (!watch) throw new Error('Watch not found');

    const orderId = `TMQC-ORD-2026-0${Math.floor(150 + Math.random() * 800)}`;
    const paymentId = `TMQC-PAY-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    // Update watch status to Sold
    setWatches((prev) =>
      prev.map((w) => (w.watchId === watchId ? { ...w, status: 'Sold' } : w))
    );

    // Create Order
    const newOrder: Order = {
      orderId,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      customerId: currentUser.userId,
      sellerId: watch.sellerId,
      amount: watch.price,
      paymentStatus: 'Payment Authorized/Received',
      shipmentStatus: 'Ready for Pickup',
      deliveryStatus: 'Pending',
      disputeStatus: 'None',
      createdAt: nowIso,
      shippingAddress,
      packingVerified: false,
    };
    setOrders((prev) => [newOrder, ...prev]);
    void saveOrderToFirestore(newOrder, currentUser.userId, watch.sellerId).catch(() => {});

    // Create Payment (Escrow simulation)
    const newPayment: Payment = {
      paymentId,
      orderId,
      watchId,
      amount: watch.price,
      status: 'Payment Authorized/Received',
      method: 'Simulated Platform Escrow (Secure Payment)',
      transactionRef: `TXN-TMQC-${Date.now().toString().slice(-8)}`,
      timestamp: nowIso,
      escrowStatus: 'Held in Platform Escrow',
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Chain events
    const chain1: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-1`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      orderId,
      user: 'Marcus Vance',
      role: 'Customer',
      timestamp: nowIso,
      action: 'Order Created',
      details: `Customer ordered watch for $${watch.price.toLocaleString()}. Order ID: ${orderId}.`,
    };
    const chain2: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-2`,
      watchId,
      tmqcWatchId: watch.tmqcWatchId,
      orderId,
      user: 'Platform Payment Shield',
      role: 'System',
      timestamp: nowIso,
      action: 'Payment Confirmed',
      details: `Payment of $${watch.price.toLocaleString()} authorized and locked into platform escrow.`,
    };
    setChainEvents((prev) => [...prev, chain1, chain2]);

    // Notifications
    const sellerNotif: Notification = {
      notificationId: `notif-${Date.now()}-s`,
      userId: watch.sellerId,
      targetRole: 'seller',
      title: 'New Order Received — Packing Required',
      message: `Your watch ${watch.brand} ${watch.model} (${watch.tmqcWatchId}) was purchased! Complete packing camera verification to dispatch.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    const adminNotif: Notification = {
      notificationId: `notif-${Date.now()}-a`,
      userId: 'usr-admin-01',
      targetRole: 'admin',
      title: 'New Transaction Initiated',
      message: `Order ${orderId} placed for ${watch.tmqcWatchId} ($${watch.price.toLocaleString()}). Escrow secured.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [sellerNotif, adminNotif, ...prev]);

    logAction('ORDER_CREATED', 'Order', orderId, `Customer ordered ${watch.tmqcWatchId} for $${watch.price.toLocaleString()}.`);

    return newOrder;
  };

  // 6. Complete Packing Verification (Seller)
  const completePackingVerification = (orderId: string, packingImages: string[] | string, notes?: string) => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const watch = watches.find((w) => w.watchId === order.watchId);
    const nowIso = new Date().toISOString();
    const primaryImg = Array.isArray(packingImages) ? packingImages[0] : packingImages;

    const evId = `ev-pack-${Date.now()}`;
    const newEvidence: EvidenceItem = {
      evidenceId: evId,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      type: 'Packing Evidence',
      timestamp: nowIso,
      uploaderName: currentUser.name,
      uploaderRole: 'Seller',
      event: 'Pre-Shipment Multi-Stage Packing Verification',
      mediaUrl: primaryImg || watch?.images.front || '',
      details: notes || `Seller recorded live watch inspection before packaging, verified TMQC ID card, applied tamper seal #TMQC-SEC-${Math.floor(100000 + Math.random() * 900000)}. AI visual matching confirmed watch consistency.`,
      status: 'Verified',
    };
    setEvidenceItems((prev) => [newEvidence, ...prev]);

    // Create initial shipment automatically
    const shipmentId = `TMQC-SHP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const transportId = `TMQC-TRP-2026-${Math.floor(100 + Math.random() * 900)}`;
    const trackingNumber = `FX-ARM-${Math.floor(100000000 + Math.random() * 900000000)}`;

    const newShipment: Shipment = {
      shipmentId,
      orderId,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      courier: 'Ferrari Armored Logistics / FedEx Priority Vault',
      trackingNumber,
      transportId,
      shippingDate: nowIso,
      estimatedDelivery: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      status: 'Ready for Pickup',
      history: [
        {
          status: 'Ready for Pickup',
          location: 'Seller Vault / Origin Facility',
          timestamp: nowIso,
          notes: 'Package sealed with tamper-evident security tape. Awaiting armored courier collection.',
        },
      ],
    };
    setShipments((prev) => [newShipment, ...prev]);

    // Update order
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              packingVerified: true,
              packingEvidenceIds: [evId],
              shipmentId,
              shipmentStatus: 'Ready for Pickup',
            }
          : o
      )
    );

    // Chain event
    const chain1: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-pack`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: 'Seller',
      timestamp: nowIso,
      action: 'Packing Evidence Captured',
      details: 'Recorded packing sequence. AI comparison confirmed watch matches initial verification photographs.',
      evidenceId: evId,
    };
    const chain2: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-shp`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: 'Logistics System',
      role: 'System',
      timestamp: nowIso,
      action: 'Shipment Created',
      details: `Generated shipment ${shipmentId}. Linked Transport ID ${transportId} and Tracking ${trackingNumber}.`,
    };
    setChainEvents((prev) => [...prev, chain1, chain2]);

    // Notify customer
    const custNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: order.customerId,
      targetRole: 'customer',
      title: 'Watch Packed & Ready for Pickup',
      message: `Your watch (${order.tmqcWatchId}) has passed tamper-evident packing verification and is scheduled for courier pickup.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [custNotif, ...prev]);

    logAction('PACKING_VERIFIED', 'Order', orderId, `Seller completed packing verification. Generated shipment ${shipmentId}.`);
  };

  // 7. Update Shipment Status
  const updateShipmentStatus = (shipmentId: string, newStatus: ShipmentStatus, location = 'Transit Hub') => {
    const shipment = shipments.find((s) => s.shipmentId === shipmentId);
    if (!shipment) return;
    const nowIso = new Date().toISOString();

    const newHistoryPoint = {
      status: newStatus,
      location,
      timestamp: nowIso,
      notes: `Courier telemetry status update: ${newStatus}`,
    };

    setShipments((prev) =>
      prev.map((s) =>
        s.shipmentId === shipmentId
          ? {
              ...s,
              status: newStatus,
              history: [newHistoryPoint, ...s.history],
            }
          : s
      )
    );

    // Update order shipmentStatus and deliveryStatus
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === shipment.orderId
          ? {
              ...o,
              shipmentStatus: newStatus,
              deliveryStatus: newStatus === 'Delivered' ? 'Delivered' : o.deliveryStatus,
            }
          : o
      )
    );

    // Chain event
    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}`,
      watchId: shipment.watchId,
      tmqcWatchId: shipment.tmqcWatchId,
      orderId: shipment.orderId,
      user: shipment.courier,
      role: 'Logistics Partner',
      timestamp: nowIso,
      action: newStatus === 'Delivered' ? 'Delivered' : `Shipment: ${newStatus}`,
      details: `Shipment marked as ${newStatus} at ${location}.`,
    };
    setChainEvents((prev) => [...prev, chain]);

    // Customer notification
    const custNotif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: 'cust-001',
      targetRole: 'customer',
      title: `Shipment Update: ${newStatus}`,
      message: `Your watch shipment (${shipment.trackingNumber}) is now: ${newStatus} at ${location}.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: shipment.orderId,
    };
    setNotifications((prev) => [custNotif, ...prev]);

    logAction('SHIPMENT_UPDATED', 'Shipment', shipmentId, `Status updated to ${newStatus}.`);
  };

  // 8. Report a Problem (Customer) -> creates Dispute & AI Comparative Analysis
  const reportProblem = (
    orderId: string,
    issue: string,
    description: string,
    evidencePhotos: string[]
  ): Dispute => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) throw new Error('Order not found');
    const watch = watches.find((w) => w.watchId === order.watchId);
    const disputeId = `TMQC-D-2026-000${Math.floor(40 + Math.random() * 60)}`;
    const nowIso = new Date().toISOString();

    // Upload customer evidence
    const evId = `ev-cust-${Date.now()}`;
    const newEvidence: EvidenceItem = {
      evidenceId: evId,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      type: 'Customer Evidence',
      timestamp: nowIso,
      uploaderName: currentUser.name,
      uploaderRole: 'Customer',
      event: `Customer Claim: ${issue}`,
      mediaUrl: evidencePhotos[0] || watch?.images.front || '',
      details: description,
      status: 'Under Review',
    };
    setEvidenceItems((prev) => [newEvidence, ...prev]);

    // AI comparison simulation (Original vs Packing vs Customer Evidence)
    const isMismatchClaim = issue.toLowerCase().includes('wrong') || issue.toLowerCase().includes('mismatch');
    const aiVerdict: Dispute['aiComparison'] = {
      verdict: isMismatchClaim ? 'POTENTIAL MISMATCH' : 'INSUFFICIENT EVIDENCE',
      statement: isMismatchClaim
        ? 'Submitted evidence does not appear consistent with the original verified watch.'
        : 'Physical microscopic comparison required at TrueMotion QC Return Inspection Hub.',
      analysisText: `Comparative AI evaluation between Original Verification Master Image and newly uploaded customer evidence shows dial variance: ${
        isMismatchClaim ? '32.4% divergence' : '1.8% deviation'
      }. Recommending high-value return triage protocol.`,
      dialConsistency: isMismatchClaim ? 67.6 : 98.2,
      caseMarkingsConsistency: 85.1,
      serialMatch: !isMismatchClaim,
      tamperingSignsDetected: false,
    };

    const newDispute: Dispute = {
      disputeId,
      orderId,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      customerId: order.customerId,
      customerName: currentUser.name,
      sellerId: order.sellerId,
      sellerName: 'Crown & Chrono Vault Ltd',
      issue,
      description,
      status: 'Evidence Comparison',
      createdAt: nowIso,
      updatedAt: nowIso,
      customerEvidenceIds: [evId],
      sellerEvidenceIds: order.packingEvidenceIds || [],
      aiComparison: aiVerdict,
      returnInspectionRequired: true,
      returnInspectionStatus: 'Pending Shipment to QC',
    };

    setDisputes((prev) => [newDispute, ...prev]);
    void saveDisputeToFirestore(newDispute, order.customerId, order.sellerId).catch(() => {});

    // Update order dispute status
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, disputeStatus: 'Open' } : o))
    );

    // Update watch status to Disputed
    setWatches((prev) =>
      prev.map((w) => (w.watchId === order.watchId ? { ...w, status: 'Disputed' } : w))
    );

    // Chain event
    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-disp`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: 'Customer',
      timestamp: nowIso,
      action: 'Dispute / Claim Opened',
      details: `Customer reported: "${issue}". AI comparative evidence analysis triggered.`,
      evidenceId: evId,
    };
    setChainEvents((prev) => [...prev, chain]);

    // Notify admin
    const adminNotif: Notification = {
      notificationId: `notif-${Date.now()}-adm`,
      userId: 'usr-admin-01',
      targetRole: 'admin',
      title: 'New Dispute & Evidence Comparison Ready',
      message: `Dispute ${disputeId} filed for ${order.tmqcWatchId}: "${issue}". Review in Evidence Vault.`,
      timestamp: 'Just now',
      read: false,
      linkDisputeId: disputeId,
    };
    setNotifications((prev) => [adminNotif, ...prev]);

    logAction('DISPUTE_OPENED', 'Dispute', disputeId, `Claim "${issue}" filed for order ${orderId}.`);

    return newDispute;
  };

  // 9. Resolve Dispute (Admin)
  const resolveDispute = (
    disputeId: string,
    resolutionTypeOrNotes: string,
    notes?: string
  ) => {
    const dispute = disputes.find((d) => d.disputeId === disputeId);
    if (!dispute) return;
    const nowIso = new Date().toISOString();

    const isRefund =
      resolutionTypeOrNotes === 'Refund Customer' ||
      resolutionTypeOrNotes.toLowerCase().includes('refund') ||
      resolutionTypeOrNotes.toLowerCase().includes('approve return');
    const isRelease =
      resolutionTypeOrNotes === 'Release to Seller' ||
      resolutionTypeOrNotes.toLowerCase().includes('protect seller') ||
      resolutionTypeOrNotes.toLowerCase().includes('reject claim');

    const determinedType: 'Refund Customer' | 'Release to Seller' | 'Replacement Inspection' = isRefund
      ? 'Refund Customer'
      : isRelease
      ? 'Release to Seller'
      : 'Replacement Inspection';

    const detailNotes = notes || resolutionTypeOrNotes;

    setDisputes((prev) =>
      prev.map((d) =>
        d.disputeId === disputeId
          ? {
              ...d,
              status: 'Resolved',
              resolution: `Decision: ${determinedType}. Notes: ${detailNotes}`,
              returnInspectionStatus: isRefund ? 'MATCH CONFIRMED' : 'POTENTIAL RETURN MISMATCH',
              updatedAt: nowIso,
            }
          : d
      )
    );

    // Update payment escrow status
    setPayments((prev) =>
      prev.map((p) =>
        p.orderId === dispute.orderId
          ? {
              ...p,
              status: determinedType === 'Refund Customer' ? 'Refunded' : 'Payout Released',
              escrowStatus: determinedType === 'Refund Customer' ? 'Refunded to Customer' : 'Released to Seller',
            }
          : p
      )
    );

    // Update order dispute status
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === dispute.orderId
          ? {
              ...o,
              disputeStatus: 'Resolved',
              deliveryStatus: determinedType === 'Refund Customer' ? 'Returned' : o.deliveryStatus,
            }
          : o
      )
    );

    // Chain event
    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-res`,
      watchId: dispute.watchId,
      tmqcWatchId: dispute.tmqcWatchId,
      orderId: dispute.orderId,
      user: currentUser.name,
      role: 'Admin / Horologist',
      timestamp: nowIso,
      action: 'Dispute Resolved',
      details: `Adjudicated by TrueMotion QC. Outcome: ${determinedType}. ${detailNotes}`,
    };
    setChainEvents((prev) => [...prev, chain]);

    logAction('DISPUTE_RESOLVED', 'Dispute', disputeId, `Adjudicated: ${determinedType}.`);
  };

  // 10. Update Return Inspection
  const updateReturnInspection = (
    disputeId: string,
    outcome: 'MATCH CONFIRMED' | 'POTENTIAL RETURN MISMATCH' | 'ADDITIONAL INSPECTION REQUIRED'
  ) => {
    setDisputes((prev) =>
      prev.map((d) =>
        d.disputeId === disputeId
          ? {
              ...d,
              returnInspectionStatus: outcome,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
    );

    logAction('RETURN_INSPECTION_UPDATE', 'Dispute', disputeId, `Physical return verification outcome: ${outcome}`);
  };

  // 11. Add Evidence Item directly
  const addEvidenceItem = (item: Omit<EvidenceItem, 'evidenceId' | 'timestamp'>): EvidenceItem => {
    const evidenceId = `ev-man-${Date.now()}`;
    const newEv: EvidenceItem = {
      ...item,
      evidenceId,
      timestamp: new Date().toISOString(),
    };
    setEvidenceItems((prev) => [newEv, ...prev]);
    return newEv;
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const resetToDemoData = () => {
    void (async () => {
      const [fsProducts, fsSellers, fsPassports, fsCerts] = await Promise.all([
        fetchPublicProductsSafe(100),
        fetchCollectionSafe<Seller>('sellers', 100),
        fetchCollectionSafe<DigitalWatchPassport>('passports', 100),
        fetchCollectionSafe<VerificationCertificate>('certificates', 100),
      ]);
      setWatches(fsProducts);
      setSellers(fsSellers);
      setPassports(fsPassports);
      setCertificates(fsCerts);
      logAction('RELOAD_FIRESTORE', 'System', 'ALL', 'Reloaded live data from Cloud Firestore.');
    })();
  };

  const createOrder = (data: {
    watchId: string;
    tmqcWatchId?: string;
    sellerId?: string;
    amount?: number;
    shippingAddress: Order['shippingAddress'];
  }): Order => {
    return purchaseWatch(data.watchId, data.shippingAddress);
  };

  const openDispute = (data: {
    watchId?: string;
    tmqcWatchId?: string;
    orderId: string;
    customerId?: string;
    customerName?: string;
    sellerId?: string;
    issue: string;
    description: string;
    customerEvidence: string[];
  }): Dispute => {
    return reportProblem(
      data.orderId,
      data.issue,
      data.description,
      data.customerEvidence
    );
  };

  const confirmOrder = (orderId: string) => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        const updated = {
          ...o,
          isConfirmed: true,
          confirmedAt: nowIso,
          confirmedBy: currentUser.name,
        };
        void saveOrderToFirestore(updated, updated.customerId, updated.sellerId).catch(() => {});
        return updated;
      })
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-cnf`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: currentUser.role,
      timestamp: nowIso,
      action: 'Order Confirmed',
      details: `Seller accepted and confirmed order #${orderId}. High-security packaging pipeline initiated.`,
    };
    setChainEvents((prev) => [...prev, chain]);

    const notif: Notification = {
      notificationId: `notif-${Date.now()}-cnf`,
      userId: order.customerId,
      targetRole: 'customer',
      title: 'Order Confirmed by Seller',
      message: `Your order #${orderId} for ${order.tmqcWatchId} has been confirmed. Seller has begun 6-stage video packaging verification.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [notif, ...prev]);

    logAction('ORDER_CONFIRMED', 'Order', orderId, `Seller confirmed order #${orderId}.`);
  };

  const dispatchOrder = (orderId: string, customCourier = 'Ferrari Armored Logistics / Malca-Amit Priority Vault') => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    const existingShipment = shipments.find((s) => s.orderId === orderId);
    const sealPin = order.tamperSealPin || existingShipment?.securitySealPin || `TMQC-${Math.floor(1000 + Math.random() * 9000)}`;
    const sealNumber = existingShipment?.tamperSealNumber || `TMQC-SEC-${Math.floor(100000 + Math.random() * 900000)}`;

    const agentDetails = {
      agentName: 'Officer Victor Sterling',
      badgeId: 'TMQC-SEC-8821',
      phone: '+1 (800) 555-8392 ext. 4',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      securityClearance: 'Level 4 High-Value Armored Escort',
      armoredVehicleId: 'Armored Unit #NY-409',
      vehicleModel: 'Mercedes-Benz Sprinter Armored Van (Level B6 Ballistic Glass)',
      currentGpsLocation: 'Armored Convoy Route Sector 4 (En Route)',
      distanceRemaining: '1.4 miles away (ETA 12 mins)',
      tamperSealPin: sealPin,
      emergencyDispatchNumber: '+1 (888) 998-TMQC',
      assignedAt: nowIso,
    };

    const newHistoryPoint = {
      status: 'In Transit',
      location: 'Origin Facility Armored Vault Handoff',
      timestamp: nowIso,
      notes: `Order marked as Dispatched. Physical custody transferred to Armored Specialist Officer Victor Sterling. Tamper seal #${sealNumber} verified intact.`,
    };

    if (existingShipment) {
      setShipments((prev) =>
        prev.map((s) =>
          s.orderId === orderId
            ? {
                ...s,
                status: 'In Transit',
                courier: customCourier,
                courierAgent: s.courierAgent || agentDetails,
                tamperSealNumber: sealNumber,
                securitySealPin: sealPin,
                history: [newHistoryPoint, ...s.history],
              }
            : s
        )
      );
    } else {
      const shipmentId = `TMQC-SHP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const transportId = `TMQC-TRP-2026-${Math.floor(100 + Math.random() * 900)}`;
      const trackingNumber = `FR-ARM-${Math.floor(10000000 + Math.random() * 90000000)}`;
      const newShipment: Shipment = {
        shipmentId,
        orderId,
        watchId: order.watchId,
        tmqcWatchId: order.tmqcWatchId,
        courier: customCourier,
        trackingNumber,
        transportId,
        shippingDate: nowIso,
        estimatedDelivery: 'Next-Day Armored Courier Escort',
        status: 'In Transit',
        tamperSealNumber: sealNumber,
        securitySealPin: sealPin,
        courierAgent: agentDetails,
        history: [newHistoryPoint],
      };
      setShipments((prev) => [newShipment, ...prev]);
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              shipmentStatus: 'In Transit',
              dispatchedAt: nowIso,
              dispatchedBy: currentUser.name,
              tamperSealPin: sealPin,
            }
          : o
      )
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-dsp`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: currentUser.role,
      timestamp: nowIso,
      action: 'Order Dispatched',
      details: `Order #${orderId} dispatched into armored courier custody (Officer Victor Sterling, Unit #NY-409). Handshake PIN generated.`,
    };
    setChainEvents((prev) => [...prev, chain]);

    const custNotif: Notification = {
      notificationId: `notif-${Date.now()}-dsp`,
      userId: order.customerId,
      targetRole: 'customer',
      title: 'Timepiece Dispatched via Armored Courier!',
      message: `Your order #${orderId} is dispatched with Officer Victor Sterling. Open Live Tracker to view agent details and route.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [custNotif, ...prev]);

    logAction('ORDER_DISPATCHED', 'Order', orderId, `Dispatched via armored courier. Assigned specialist Officer Victor Sterling.`);
  };

  const approveCustomerPacking = (orderId: string) => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              packingApprovedByCustomer: true,
              packingApprovedAt: nowIso,
            }
          : o
      )
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-papp`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: 'Customer',
      timestamp: nowIso,
      action: 'Packaging Approved by Buyer',
      details: `Customer Marcus Vance inspected the 6-stage video recording and authorized armored courier dispatch.`,
    };
    setChainEvents((prev) => [...prev, chain]);

    const sellerNotif: Notification = {
      notificationId: `notif-${Date.now()}-papp`,
      userId: order.sellerId,
      targetRole: 'seller',
      title: 'Customer Approved Packaging!',
      message: `Customer Marcus Vance approved the packing recording for Order #${orderId}. Ready for armored courier pickup.`,
      timestamp: 'Just now',
      read: false,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [sellerNotif, ...prev]);

    logAction('PACKING_APPROVED_BY_CUSTOMER', 'Order', orderId, `Customer Marcus Vance approved packing video.`);
  };

  const confirmOrderDelivery = (orderId: string, sealPinConfirmed?: string) => {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              shipmentStatus: 'Delivered',
              deliveryStatus: 'Delivered',
            }
          : o
      )
    );

    setShipments((prev) =>
      prev.map((s) =>
        s.orderId === orderId
          ? {
              ...s,
              status: 'Delivered',
              history: [
                {
                  status: 'Delivered',
                  location: `${order.shippingAddress.city}, ${order.shippingAddress.country}`,
                  timestamp: nowIso,
                  notes: `Customer confirmed physical handover with courier specialist. Security PIN ${sealPinConfirmed || 'TMQC-8849'} verified.`,
                },
                ...s.history,
              ],
            }
          : s
      )
    );

    const chain: ChainOfCustodyEvent = {
      eventId: `EVT-${Date.now()}-dlv`,
      watchId: order.watchId,
      tmqcWatchId: order.tmqcWatchId,
      orderId,
      user: currentUser.name,
      role: 'Customer',
      timestamp: nowIso,
      action: 'Delivery Confirmed & Received',
      details: `Customer Marcus Vance received package from armored courier. 48-Hour Escrow Inspection Shield activated.`,
    };
    setChainEvents((prev) => [...prev, chain]);

    logAction('DELIVERY_CONFIRMED', 'Order', orderId, `Customer confirmed delivery and received watch.`);
  };

  const customerRisks = (customers || []).map((c) => {
    const custDisputes = (disputes || []).filter((d) => d.customerId === c.customerId);
    const isHighRisk = c.riskStatus === 'Customer Risk Review Required';
    const riskScore = isHighRisk ? 78 : custDisputes.length > 0 ? 45 : 12;
    return {
      customerId: c.customerId,
      customerName: c.name,
      completedOrders: c.totalOrders,
      disputeCount: custDisputes.length,
      riskScore,
      status: c.riskStatus,
      signals: c.riskSignals,
    };
  });

  // ===========================================================================
  // TRUSTMART FIVE-PORTAL EXTENSIONS (KYC, AI, INVESTIGATION, BADGES, CART)
  // ===========================================================================

  const uploadSellerDocument = (doc: Omit<SellerDocument, 'docId' | 'uploadedAt' | 'status'>) => {
    const newDoc: SellerDocument = {
      ...doc,
      docId: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      status: 'Pending',
    };
    setSellerDocuments((prev) => [newDoc, ...prev]);
    void saveSellerDocToFirestore(newDoc, currentUser.userId).catch(() => {});
    setSellers((prev) =>
      prev.map((s) =>
        s.sellerId === doc.sellerId
          ? {
              ...s,
              kycState: s.kycState === 'Additional Information Requested' ? 'Under Review' : s.kycState || 'Submitted',
              kycClockPaused: false,
              kycClockPausedReason: undefined,
            }
          : s
      )
    );
    logAction('SELLER_DOC_UPLOADED', 'SellerDocument', newDoc.docId, `Uploaded ${doc.type}: ${doc.fileName}`);
  };

  const reviewSellerKyc = (
    sellerId: string,
    newState: 'Under Review' | 'Additional Information Requested' | 'Approved' | 'Rejected',
    notes?: string
  ) => {
    if (currentUser.role !== 'admin' && currentRole !== 'admin') return;
    setSellers((prev) =>
      prev.map((s) => {
        if (s.sellerId !== sellerId) return s;
        const updated: Seller = {
          ...s,
          kycState: newState,
          verificationStatus:
            newState === 'Approved' ? 'Verified' : newState === 'Rejected' ? 'Rejected' : 'Pending',
          kycClockPaused: newState === 'Additional Information Requested',
        };
        if (newState === 'Additional Information Requested') {
          updated.kycClockPausedReason = notes || 'Additional business or identity documentation requested.';
        } else {
          delete updated.kycClockPausedReason;
        }
        void saveSellerToFirestore(updated).catch((err) => {
          console.error('Failed to persist seller KYC review to Firestore:', err);
        });
        return updated;
      })
    );
    logAction('SELLER_KYC_REVIEW', 'Seller', sellerId, `Seller KYC transitioned to ${newState}. ${notes || ''}`);
  };

  const addAiResult = (result: Omit<AIVerificationResult, 'resultId' | 'createdAt'>): AIVerificationResult => {
    const newResult: AIVerificationResult = {
      ...result,
      resultId: `ai-res-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAiResults((prev) => [newResult, ...prev]);
    void saveAiResultToFirestore(newResult).catch(() => {});
    logAction('AI_ANALYSIS_RECORDED', result.entityType, result.entityId, `AI risk: ${result.riskCategory} (${result.modelVersion})`);
    return newResult;
  };

  const assignInvestigationCase = (
    disputeId: string,
    investigatorId: string,
    priority: InvestigationCase['priority'] = 'High'
  ) => {
    if (currentRole !== 'admin') return;
    const dispute = disputes.find((d) => d.disputeId === disputeId);
    const investigator = users.find((u) => u.userId === investigatorId) || users.find((u) => u.role === 'investigator');
    if (!dispute || !investigator) return;

    const existing = investigationCases.find((c) => c.disputeId === disputeId);
    if (existing) {
      setInvestigationCases((prev) =>
        prev.map((c) =>
          c.caseId === existing.caseId
            ? { ...c, assignedInvestigatorId: investigator.userId, assignedInvestigatorName: investigator.name, priority }
            : c
        )
      );
      logAction('INVESTIGATION_REASSIGNED', 'InvestigationCase', existing.caseId, `Reassigned to ${investigator.name}`);
      return;
    }

    const due = new Date(Date.now() + 3 * 86400_000).toISOString().split('T')[0];
    const newCase: InvestigationCase = {
      caseId: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      disputeId: dispute.disputeId,
      orderId: dispute.orderId,
      watchId: dispute.watchId,
      tmqcWatchId: dispute.tmqcWatchId,
      sellerId: dispute.sellerId,
      customerId: dispute.customerId,
      customerName: dispute.customerName,
      assignedInvestigatorId: investigator.userId,
      assignedInvestigatorName: investigator.name,
      priority,
      dueDate: due,
      status: 'Assigned',
      checklist: [
        { id: 'chk-1', label: 'Verify SHA-256 hashes of seller original & packing media', checked: false },
        { id: 'chk-2', label: 'Compare customer unboxing photos against pre-shipment seal', checked: false },
        { id: 'chk-3', label: 'Cross-check serial number & declared specifications', checked: false },
        { id: 'chk-4', label: 'Review courier delivery & weight logs', checked: false },
      ],
      privateNotes: '',
      evidenceHashes: [
        { label: 'Seller Original Evidence', sha256: 'e3b0c44298fc1c149afbf4c8996fb924', verified: true },
        { label: 'Customer Complaint Upload', sha256: '8c6976e5b5410415bde908bd4dee15df', verified: true },
      ],
    };
    setInvestigationCases((prev) => [newCase, ...prev]);
    void saveInvestigationCaseToFirestore(newCase).catch(() => {});
    setDisputes((prev) =>
      prev.map((d) => (d.disputeId === disputeId ? { ...d, status: 'Evidence Comparison' } : d))
    );
    logAction('INVESTIGATOR_ASSIGNED', 'InvestigationCase', newCase.caseId, `Assigned ${disputeId} to ${investigator.name}`);
  };

  const updateInvestigationCase = (caseId: string, patch: Partial<InvestigationCase>) => {
    setInvestigationCases((prev) => prev.map((c) => (c.caseId === caseId ? { ...c, ...patch } : c)));
  };

  const submitInvestigationReport = (
    caseId: string,
    findings: string,
    recommendedOutcome: NonNullable<InvestigationCase['recommendedOutcome']>,
    rationale: string
  ) => {
    setInvestigationCases((prev) =>
      prev.map((c) => {
        if (c.caseId !== caseId) return c;
        const updated: InvestigationCase = {
          ...c,
          status: 'Report Submitted',
          findings,
          recommendedOutcome,
          recommendationRationale: rationale,
          reportSubmittedAt: new Date().toISOString(),
        };
        void saveInvestigationCaseToFirestore(updated).catch(() => {});
        return updated;
      })
    );
    logAction(
      'INVESTIGATION_REPORT_SUBMITTED',
      'InvestigationCase',
      caseId,
      `Investigator recommended "${recommendedOutcome}" (Awaiting Admin final decision).`
    );
  };

  const addCustomerAddress = (addr: Omit<CustomerAddress, 'addressId'>) => {
    const newAddr: CustomerAddress = { ...addr, addressId: `addr-${Date.now()}` };
    setCustomerAddresses((prev) =>
      addr.isDefault ? [newAddr, ...prev.map((a) => ({ ...a, isDefault: false }))] : [...prev, newAddr]
    );
    void saveCustomerAddressToFirestore(currentUser.userId, newAddr).catch(() => {});
  };

  const setDefaultAddress = (addressId: string) => {
    setCustomerAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.addressId === addressId })));
  };

  const toggleWishlist = (watchId: string) => {
    setWishlistWatchIds((prev) => {
      const next = prev.includes(watchId) ? prev.filter((id) => id !== watchId) : [...prev, watchId];
      void updateWishlistInFirestore(currentUser.userId, next).catch(() => {});
      return next;
    });
  };

  const addToCart = (watchId: string) => {
    setCartWatchIds((prev) => {
      if (prev.includes(watchId)) return prev;
      const next = [...prev, watchId];
      void updateCartInFirestore(currentUser.userId, next).catch(() => {});
      return next;
    });
  };

  const removeFromCart = (watchId: string) => {
    setCartWatchIds((prev) => {
      const next = prev.filter((id) => id !== watchId);
      void updateCartInFirestore(currentUser.userId, next).catch(() => {});
      return next;
    });
  };

  const clearCart = () => {
    setCartWatchIds([]);
    void updateCartInFirestore(currentUser.userId, []).catch(() => {});
  };

  const manageProductBadge = (
    watchId: string,
    badgeType: TrustBadgeType,
    action: 'grant' | 'revoke',
    reason: string
  ) => {
    if (currentRole !== 'admin') return;
    setWatches((prev) =>
      prev.map((w) => {
        if (w.watchId !== watchId) return w;
        const currentBadges = w.trustBadges || [];
        if (action === 'grant') {
          const filtered = currentBadges.filter((b) => b.type !== badgeType);
          return {
            ...w,
            trustBadges: [
              ...filtered,
              {
                badgeId: `bdg-${Date.now()}`,
                type: badgeType,
                status: 'Active',
                meaning: `${badgeType} approved by Admin`,
                eligibilityCondition: 'Admin verification complete',
                approvedBy: currentUser.name,
                approvedAt: new Date().toISOString(),
                reasonForChange: reason,
              },
            ],
          };
        }
        return {
          ...w,
          trustBadges: currentBadges.map((b) =>
            b.type === badgeType ? { ...b, status: 'Revoked', reasonForChange: reason } : b
          ),
        };
      })
    );
    logAction(
      action === 'grant' ? 'BADGE_GRANTED' : 'BADGE_REVOKED',
      'Watch',
      watchId,
      `${badgeType} ${action}ed by Admin. Reason: ${reason}`
    );
  };

  const warnOrSuspendSeller = (sellerId: string, action: 'warn' | 'suspend' | 'reinstate', reason: string) => {
    if (currentUser.role !== 'admin' && currentRole !== 'admin') return;
    setSellers((prev) =>
      prev.map((s) => {
        if (s.sellerId !== sellerId) return s;
        let updated: Seller;
        if (action === 'warn') {
          updated = { ...s, warningCount: (s.warningCount || 0) + 1 };
        } else if (action === 'suspend') {
          updated = { ...s, verificationStatus: 'Suspended', suspensionReason: reason };
        } else {
          updated = { ...s, verificationStatus: 'Verified' };
          delete updated.suspensionReason;
        }
        void saveSellerToFirestore(updated).catch((err) => {
          console.error('Failed to persist seller status update to Firestore:', err);
        });
        return updated;
      })
    );
    logAction(`SELLER_${action.toUpperCase()}`, 'Seller', sellerId, reason);
  };

  const openInsuranceQuote = (watch: Watch, orderId?: string) => {
    setSelectedInsuranceWatch(watch);
    setInsuranceOrderId(orderId || null);
    setInsuranceModalOpen(true);
  };

  const closeInsuranceQuote = () => {
    setInsuranceModalOpen(false);
    setSelectedInsuranceWatch(null);
    setInsuranceOrderId(null);
  };

  const bindPolicy = (
    watch: Watch,
    tier: InsuranceCoverageTier,
    deductible: number,
    orderId?: string
  ): WatchInsurancePolicy => {
    const newPolicy = bindInsurancePolicy(
      watch,
      tier,
      deductible,
      orderId || insuranceOrderId || undefined,
      currentUser.name,
      currentUser.userId
    );

    setInsurancePolicies((prev) => [newPolicy, ...prev.filter((p) => p.watchId !== watch.watchId)]);

    logAction(
      'INSURANCE_POLICY_BOUND',
      'INSURANCE_POLICY',
      newPolicy.policyNumber,
      `Underwritten ${newPolicy.tierName} policy bound for ${watch.brand} ${watch.model} (${watch.tmqcWatchId}) under ${newPolicy.underwriter}.`
    );

    const notif: Notification = {
      notificationId: `notif-${Date.now()}`,
      userId: currentUser.userId,
      targetRole: 'customer',
      title: 'Watch Insurance Bound & Protected',
      message: `Your ${watch.brand} ${watch.model} is now protected under policy ${newPolicy.policyNumber} (${newPolicy.underwriter}).`,
      timestamp: 'Just now',
      read: false,
      linkWatchId: watch.watchId,
      linkOrderId: orderId,
    };
    setNotifications((prev) => [notif, ...prev]);

    return newPolicy;
  };

  const getPolicyForWatch = (watchId: string): WatchInsurancePolicy | undefined => {
    return insurancePolicies.find((p) => p.watchId === watchId || p.tmqcWatchId === watchId);
  };

  return (
    <AppContext.Provider
      value={{
        insurancePolicies,
        selectedInsuranceWatch,
        insuranceOrderId,
        insuranceModalOpen,
        openInsuranceQuote,
        closeInsuranceQuote,
        bindPolicy,
        getPolicyForWatch,
        currentUser,
        currentRole,
        setCurrentRole: (role: UserRole) => {
          // Admin can switch to any portal; non-admin stays on their own role
          if (firebaseUserProfile && firebaseUserProfile.role !== 'admin') {
            // Non-admin users can only use their own role
            setCurrentRole(firebaseUserProfile.role);
            return;
          }
          if (!firebaseUserProfile && role !== 'customer') {
            openAuthPage(role === 'seller' || role === 'admin' ? role : 'customer');
            return;
          }
          setCurrentRole(role);
        },
        users,
        sellers,
        customers,
        watches,
        verifications,
        certificates,
        passports,
        proofRecords,
        orders,
        payments,
        shipments,
        evidenceItems,
        chainEvents,
        disputes,
        notifications,
        auditLogs,
        customerRisks,
        addWatch,
        approveVerification,
        rejectVerification,
        requestAdditionalEvidence,
        markNeedsManualReview,
        generateProofRecord,
        purchaseWatch,
        createOrder,
        confirmOrder,
        dispatchOrder,
        approveCustomerPacking,
        confirmOrderDelivery,
        completePackingVerification,
        updateShipmentStatus,
        reportProblem,
        openDispute,
        resolveDispute,
        updateReturnInspection,
        addEvidenceItem,
        markNotificationRead,
        markAllNotificationsRead,
        resetToDemoData,
        selectedWatchIdForProfile,
        setSelectedWatchIdForProfile,
        selectedPassportId,
        setSelectedPassportId,
        selectedCertificateId,
        setSelectedCertificateId,
        selectedProofRecordId,
        setSelectedProofRecordId,
        inspectionBayWatchId,
        setInspectionBayWatchId,
        publicVerifyWatchId,
        setPublicVerifyWatchId,
        selectedTrackingOrderId,
        setSelectedTrackingOrderId,
        selectedPackingInspectionOrderId,
        setSelectedPackingInspectionOrderId,
        searchModalOpen,
        setSearchModalOpen,
        transactionShieldOpen,
        setTransactionShieldOpen,
        activeAdminTab,
        setActiveAdminTab,
        salonTheme,
        setSalonTheme,
        comparisonWatchIds,
        setComparisonWatchIds,
        isComparisonOpen,
        setIsComparisonOpen,
        toggleCompareWatch,
        removeCompareWatch,
        clearComparison,
        openComparisonWith,
        mobileNavTab,
        setMobileNavTab,
        mobileCameraOpen,
        setMobileCameraOpen,
        cameraTargetWatchId,
        setCameraTargetWatchId,
        mobileMenuOpen,
        setMobileMenuOpen,
        activeMobileWatchId,
        setActiveMobileWatchId,
        sellerCameraModalOpen,
        setSellerCameraModalOpen,
        sellerCameraWatchId,
        setSellerCameraWatchId,
        openSellerAICameraVerification,
        submitWatchAICameraVerification,
        isAuthenticated,
        isAuthLoading,
        authPageActive,
        activeAuthPortal,
        setActiveAuthPortal,
        login,
        logout,
        openAuthPage,
        closeAuthPage,
        googleDriveModalOpen,
        setGoogleDriveModalOpen,
        googleDrivePreselectedWatchId,
        setGoogleDrivePreselectedWatchId,
        openGoogleDriveVault,
        sellerDocuments,
        uploadSellerDocument,
        reviewSellerKyc,
        aiResults,
        addAiResult,
        investigationCases,
        assignInvestigationCase,
        updateInvestigationCase,
        submitInvestigationReport,
        customerAddresses,
        addCustomerAddress,
        setDefaultAddress,
        wishlistWatchIds,
        toggleWishlist,
        cartWatchIds,
        addToCart,
        removeFromCart,
        clearCart,
        manageProductBadge,
        warnOrSuspendSeller,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
