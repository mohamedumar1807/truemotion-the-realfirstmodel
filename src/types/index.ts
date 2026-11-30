export type UserRole = 'admin' | 'seller' | 'customer' | 'investigator' | 'ai_analyst';

export type AdminSubRole = 'Super Admin' | 'Verification Admin' | 'Complaint Admin' | 'Finance Admin';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  roles?: UserRole[];              // Legacy — kept for backward compat; prefer `role`
  availableRoles?: UserRole[];     // Portals this user can log in to (e.g. customer + seller)
  adminSubRole?: AdminSubRole;
  phone?: string;
  avatar?: string;
  status: 'Active' | 'Suspended';
  mfaEnabled?: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

export interface Seller {
  sellerId: string;
  userId: string;
  businessName: string;
  gstin?: string;
  aadhaarNumberMasked?: string;   // Stored masked: "XXXX XXXX 1234"
  panNumber?: string;             // PAN in standard format: "ABCDE1234F"
  address: string;
  payoutDetails: {
    bankName: string;
    accountNumberMasked: string;
    routingOrIfsc: string;
    accountHolder: string;
  };
  verificationStatus: 'Pending' | 'Verified' | 'Rejected' | 'Suspended';
  kycState?: 'Submitted' | 'Under Review' | 'Additional Information Requested' | 'Approved' | 'Rejected';
  kycSubmittedAt?: string;
  kycClockPaused?: boolean;
  kycClockPausedReason?: string;
  kycTargetDays?: number;
  kycElapsedDays?: number;
  warningCount?: number;
  suspensionReason?: string;
  rating: number;
  totalSales: number;
  joinedDate: string;
}

export type CustomerVerificationLevel = 'Basic' | 'Verified' | 'Trusted';
export type CustomerRiskStatus = 'Normal' | 'Customer Risk Review Required';

export interface Customer {
  customerId: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  verificationLevel: CustomerVerificationLevel;
  riskStatus: CustomerRiskStatus;
  riskSignals: string[];
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
}

export type WatchCategory =
  | 'TMQC Verified Authentic'
  | 'TMQC Verified Independent'
  | 'TMQC Homage / Alternative'
  | 'Refurbished';

export type WatchType = WatchCategory;

export type DisputeIssue =
  | 'Not as described'
  | 'Broken seal'
  | 'Missing item'
  | 'Suspected alteration'
  | 'Delivery damage'
  | 'Wrong watch received'
  | 'Watch appears different from verified listing'
  | 'Physical damage not in original evidence'
  | 'Missing accessories/box/papers'
  | 'Serial number does not match'
  | 'Package arrived tampered/damaged'
  | 'Other';

export type WatchStatus =
  | 'Draft'
  | 'Verification Requested'
  | 'Under Verification'
  | 'Additional Evidence Required'
  | 'Verified'
  | 'Rejected'
  | 'Listed'
  | 'Sold'
  | 'Disputed';

export interface WatchImages {
  front: string;
  dial: string;
  back: string;
  side: string;
  crown: string;
  bezel: string;
  bracelet: string;
  clasp: string;
  serial: string;
  accessories?: string;
}

export interface Watch {
  watchId: string;
  tmqcWatchId: string; // e.g. TMQC-W-2026-00184
  brand: string;
  model: string;
  reference: string;
  serial: string;
  serialMasked: string;
  year: number;
  watchType: WatchCategory;
  refurbishmentDetails?: string;
  movement: 'Automatic' | 'Mechanical' | 'Quartz';
  condition: 'New' | 'Pre-Owned - Mint' | 'Pre-Owned - Excellent' | 'Pre-Owned - Good';
  caseSize: string;
  dialColor: string;
  caseMaterial: string;
  price: number;
  description: string;
  box: boolean;
  papers: boolean;
  accessories: string[];
  images: WatchImages;
  submittedEvidence?: Record<string, string>;
  videoEvidence?: string;
  videoDuration?: number;
  videoRecordedAt?: string;
  videoVerificationStatus?: 'Recorded' | 'Pending' | 'Uploaded';
  verificationNotes?: string;
  sellerId: string;
  status: WatchStatus;
  createdAt: string;
  verifiedAt?: string;
  inspectionFindings?: string;
  aiInspectionReport?: StructuredAIInspectionReport;
  scarcityType?: 'Low Stock' | 'Rare Find' | 'Limited Edition' | 'Vault Exclusive';
  stockCount?: number;
  editionRun?: string;
  activeViewersCount?: number;
  serviceHistory?: WatchServiceHistoryItem[];
  warrantyExpiryDate?: string;
  warrantyMonthsRemaining?: number;
  warrantyDurationMonths?: number;
  productCategory?:
    | 'Horology & Watches'
    | 'Electronics'
    | 'Bags & Travel'
    | 'Home & Living'
    | 'Beauty & Personal Care'
    | 'Fashion'
    | 'Books & Media'
    | 'Sports & Outdoors';
  trustBadges?: ProductTrustBadge[];
  lowStockThreshold?: number;
}

export interface WatchServiceHistoryItem {
  serviceId?: string;
  serviceDate: string; // e.g. '2025-11-10'
  serviceType: string; // e.g. 'Complete Movement Overhaul & Regulation' | 'Factory Ultrasonic Cleaning & Gasket Recalibration' | 'Battery & Pressure Seal Service'
  servicedBy: string; // e.g. 'Geneva Horological Bench #02' | 'Zurich Master Service Atelier' | 'TrueMotion QC Authorized Center'
  warrantyDurationMonths: number; // e.g. 12, 24, 36
  warrantyExpiryDate: string; // e.g. '2027-11-10'
  notes?: string;
  pressureTestBar?: number;
}

export type TMQCInspectionStatus = 'PASS' | 'REVIEW_REQUIRED' | 'INSUFFICIENT_EVIDENCE' | 'RISK_FLAGGED';
export type TMQCEvidenceCompleteness = 'HIGH' | 'GOOD' | 'MEDIUM' | 'LOW';
export type TMQCCrossImageConsistency = 'CONSISTENT' | 'INCONSISTENT' | 'UNCERTAIN';
export type TMQCAIRecommendation = 'SEND_TO_ADMIN' | 'REQUEST_MORE_EVIDENCE' | 'REJECT_ANOMALOUS' | 'CLEAR FOR ADMIN REVIEW' | 'ADDITIONAL EVIDENCE REQUIRED' | 'HIGH-RISK — ADMIN REVIEW';

export type AIConsistencyResult =
  | 'HIGH CONSISTENCY'
  | 'ADDITIONAL EVIDENCE REQUIRED'
  | 'POTENTIAL INCONSISTENCY'
  | 'MANUAL REVIEW REQUIRED';

export interface CameraStageResult {
  stageNumber: number;
  title: string;
  targetFocus: string;
  status: 'Pending' | 'Captured' | 'Passed' | 'Flagged' | 'Needs Review';
  score: number;
  notes: string;
  capturedImage?: string;
  ocrExtracted?: string;
}

export interface VerificationRecord {
  verificationId: string;
  watchId: string;
  tmqcWatchId: string;
  aiConsistencyResult: AIConsistencyResult;
  aiNotes: string;
  stages: CameraStageResult[];
  reviewer: string;
  decision: 'Approved' | 'Rejected' | 'Additional Evidence Requested' | 'Pending';
  decisionNotes?: string;
  date: string;
  certificateId?: string;
  passportId?: string;
}

export type EvidenceType =
  | 'Original Photos'
  | 'AI Inspection Images'
  | 'Videos'
  | 'OCR Results'
  | 'AI Findings'
  | 'Admin Notes'
  | 'Certificate'
  | 'Packing Evidence'
  | 'Shipment Records'
  | 'Customer Evidence'
  | 'Return Evidence'
  | 'Dispute Evidence';

export interface EvidenceItem {
  evidenceId: string;
  watchId: string;
  tmqcWatchId: string;
  orderId?: string;
  type: EvidenceType;
  timestamp: string;
  uploaderName: string;
  uploaderRole: string;
  event: string;
  mediaUrl: string;
  details: string;
  status: 'Verified' | 'Flagged' | 'Under Review';
}

export interface VerificationCertificate {
  certificateId: string; // e.g. TMQC-CERT-2026-0842
  watchId: string;
  tmqcWatchId: string;
  brand: string;
  model: string;
  reference: string;
  verificationDate: string;
  status: 'VERIFIED';
  evidenceSummary: string;
  reviewer: string;
  qrCodeUrl: string;
  disclaimer: string;
}

export interface DigitalWatchPassport {
  passportId: string; // e.g. TMQC-PASS-2026-0842
  watchId: string;
  tmqcWatchId: string;
  brand: string;
  model: string;
  reference: string;
  serialMasked: string;
  watchType: WatchCategory;
  condition: string;
  verificationDate: string;
  verificationStatus: 'TMQC VERIFIED';
  aiFindingsSummary: string;
  humanReviewerDecision: string;
  certificateId: string;
  proofId?: string;
  tamperSealId?: string;
  grossWeight?: string;
  packingRecordId?: string;
  inspectorStation?: string;
  qrCodeUrl: string;
  lastUpdated: string;
}

export type PhysicalQCState = 'PASS' | 'REVIEW' | 'NOT CHECKED';

export interface PhysicalQCCheckItem {
  id: string;
  category: 'Dial' | 'Bezel & Crown' | 'Crystal / Surface' | 'Caseback & Identification' | 'Movement & Escapement';
  title: string;
  description: string;
  state: PhysicalQCState;
  notes?: string;
}

export interface ProofRecord {
  proofId: string; // e.g. TMQC-PROOF-8839
  watchId: string;
  tmqcWatchId: string; // e.g. TMQC-W-000128
  inspectionId: string; // e.g. TMQC-QC-8839
  tamperSealId: string; // e.g. TM-SEAL-89240
  grossWeight: string; // e.g. 142.85 g
  packingRecordId: string; // e.g. TMQC-P-00124
  inspectorName: string; // e.g. Julian Sterling (Lead Horologist)
  inspectorStation: string; // e.g. Station #02 (Geneva Bench)
  verificationTimestamp: string;
  sha256Digest: string;
  status: 'VERIFIED & SEALED' | 'DISPUTE PENDING';
  qrCodeUrl: string;
  demoProofUrl?: string;
  evidenceImages?: Record<string, string>;
  checklistPassed: {
    item: string;
    details: string;
    passed: boolean;
    state?: PhysicalQCState;
  }[];
  timegrapherRate: string; // +2 s/d
  timegrapherAmplitude: string; // 295°
  timegrapherBeatError: string; // 0.1 ms
}

export type PaymentStatus =
  | 'Payment Pending'
  | 'Payment Authorized/Received'
  | 'Payment Failed'
  | 'Refund Pending'
  | 'Refunded'
  | 'Payout Pending'
  | 'Payout Released';

export type ShipmentStatus =
  | 'Ready for Pickup'
  | 'Picked Up'
  | 'In Transit'
  | 'At Hub'
  | 'Out for Delivery'
  | 'Delivered';

export interface PackingStep {
  stepNumber: number;
  label: string;
  description: string;
  capturedImage?: string;
  completed: boolean;
  aiVerificationMatch?: boolean;
}

export interface CourierAgentDetails {
  agentName: string;
  badgeId: string;
  phone: string;
  avatarUrl: string;
  securityClearance: string;
  armoredVehicleId: string;
  vehicleModel: string;
  currentGpsLocation: string;
  distanceRemaining?: string;
  tamperSealPin: string;
  emergencyDispatchNumber: string;
  assignedAt?: string;
}

export interface Order {
  orderId: string; // e.g. TMQC-ORD-2026-0129
  watchId: string;
  tmqcWatchId: string;
  customerId: string;
  sellerId: string;
  amount: number;
  paymentStatus: PaymentStatus;
  shipmentStatus: ShipmentStatus;
  deliveryStatus: 'Pending' | 'Delivered' | 'Returned';
  disputeStatus?: 'None' | 'Open' | 'Under Review' | 'Resolved';
  createdAt: string;
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  packingVerified: boolean;
  packingEvidenceIds?: string[];
  shipmentId?: string;
  isConfirmed?: boolean;
  confirmedAt?: string;
  confirmedBy?: string;
  packingApprovedByCustomer?: boolean;
  packingApprovedAt?: string;
  dispatchedAt?: string;
  dispatchedBy?: string;
  tamperSealPin?: string;
}

export interface Payment {
  paymentId: string;
  orderId: string;
  watchId: string;
  amount: number;
  status: PaymentStatus;
  method: string;
  transactionRef: string;
  timestamp: string;
  escrowStatus: 'Held in Platform Escrow' | 'Released to Seller' | 'Refunded to Customer';
}

export interface ShipmentTrackingPoint {
  status: string;
  location: string;
  timestamp: string;
  notes?: string;
}

export interface Shipment {
  shipmentId: string; // e.g. TMQC-SHP-2026-9041
  orderId: string;
  watchId: string;
  tmqcWatchId: string;
  courier: string;
  trackingNumber: string;
  transportId: string;
  shippingDate: string;
  estimatedDelivery: string;
  status: ShipmentStatus;
  history: ShipmentTrackingPoint[];
  courierAgent?: CourierAgentDetails;
  tamperSealNumber?: string;
  securitySealPin?: string;
}

export interface ChainOfCustodyEvent {
  eventId: string;
  watchId: string;
  tmqcWatchId: string;
  orderId?: string;
  user: string;
  role: string;
  timestamp: string;
  action: string;
  details: string;
  evidenceId?: string;
}

export type DisputeStatus =
  | 'Open'
  | 'Under Review'
  | 'Waiting for Customer/Seller'
  | 'Evidence Comparison'
  | 'Resolved'
  | 'Closed';

export interface AIComparisonFinding {
  verdict: 'STRONG VISUAL CONSISTENCY' | 'POTENTIAL MISMATCH' | 'INSUFFICIENT EVIDENCE';
  statement: string;
  analysisText: string;
  dialConsistency: number; // percentage
  caseMarkingsConsistency: number;
  serialMatch: boolean;
  tamperingSignsDetected: boolean;
}

export interface Dispute {
  disputeId: string; // e.g. TMQC-D-2026-00031
  orderId: string;
  watchId: string;
  tmqcWatchId: string;
  customerId: string;
  customerName: string;
  sellerId: string;
  sellerName: string;
  issue: string; // e.g. "Wrong watch received", "Physical damage", "Serial mismatch"
  description: string;
  status: DisputeStatus;
  resolution?: string;
  createdAt: string;
  updatedAt: string;
  customerEvidenceIds: string[];
  sellerEvidenceIds: string[];
  aiComparison?: AIComparisonFinding;
  returnInspectionRequired?: boolean;
  returnInspectionStatus?: 'Pending Shipment to QC' | 'QC Inspection In Progress' | 'MATCH CONFIRMED' | 'POTENTIAL RETURN MISMATCH' | 'ADDITIONAL INSPECTION REQUIRED';
}

export interface Notification {
  notificationId: string;
  userId: string;
  targetRole: UserRole | 'all';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkWatchId?: string;
  linkOrderId?: string;
  linkDisputeId?: string;
}

export interface AuditLog {
  logId: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  ipMasked: string;
  details: string;
}

export interface MarketplaceFilter {
  brand: string;
  watchType: string;
  condition: string;
  movement: string;
  minPrice: number;
  maxPrice: number;
  searchQuery: string;
  tmqcVerifiedOnly: boolean;
}

export interface StructuredAIInspectionReport {
  // Primary structured fields requested by user
  inspection_status?: TMQCInspectionStatus;
  evidence_completeness?: TMQCEvidenceCompleteness;
  detected_brand?: string;
  detected_model?: string;
  reference_text?: string;
  serial_text?: string;
  watch_type?: string;
  movement_observation?: string;
  dial_case_details?: string;
  movement_indicators?: string;
  bracelet_strap_consistency?: string;
  condition_observations?: string[];
  cross_image_consistency?: TMQCCrossImageConsistency;
  cross_angle_consistency?: string;
  evidence_quality?: 'GOOD' | 'MEDIUM' | 'LOW' | 'COMPLETE' | 'INCOMPLETE' | 'EXCELLENT';
  capture_quality_percent?: number;
  ocr_serial_detected?: string;
  timestamp?: string;
  risk_flags?: string[];
  missing_or_unclear_evidence?: string[];
  ai_recommendation?: TMQCAIRecommendation;
  inspection_summary?: string;
  analysis_summary?: string;
  disclaimer?: string;

  // Specific Gemini AI Inspection findings requested by user
  watch_detected?: string;
  dial_branding_details?: string;
  caseback_details?: string;
  crown_side_condition?: string;
  reference_serial_visibility?: string;
  bracelet_strap_condition?: string;
  accessories_evidence?: string;
  visible_inconsistencies?: string;
  inspection_confidence_percent?: number;
  overall_evidence_assessment?: string;
  evidence_visibility?: string;
  watch_details?: string;
  condition_observations_text?: string;
  additional_evidence_required?: string;
  video_evidence_analyzed?: boolean;
  video_observations?: string;
  video_continuity_verified?: boolean;

  // Compatibility fields
  watchDetected?: 'YES' | 'NO';
  evidenceQuality?: 'GOOD' | 'MEDIUM' | 'LOW';
  dialVisibility?: 'CLEAR' | 'PARTIAL' | 'UNCLEAR';
  casebackVisibility?: 'CLEAR' | 'PARTIAL' | 'UNCLEAR';
  referenceDetected?: 'YES' | 'NO';
  serialDetected?: 'YES' | 'NO';
  visibleCondition?: 'GOOD' | 'MINOR DAMAGE' | 'SIGNIFICANT DAMAGE';
  evidenceCompleteness?: 'HIGH' | 'MEDIUM' | 'LOW';
  visualConsistency?: 'HIGH' | 'MEDIUM' | 'LOW';
  potentialRisk?: 'LOW' | 'MEDIUM' | 'HIGH';
  aiRecommendation?: 'CLEAR FOR ADMIN REVIEW' | 'ADDITIONAL EVIDENCE REQUIRED' | 'HIGH-RISK — ADMIN REVIEW' | 'SEND_TO_ADMIN' | 'REQUEST_MORE_EVIDENCE' | 'REJECT_ANOMALOUS';
  analysisNotes?: string;
  dialObservations?: string;
  casebackObservations?: string;
  serialAreaObservations?: string;
  riskIndicators?: string[];
  confidenceDisclaimer?: string;
}

export interface VerificationSession {
  verificationId?: string;
  sessionId: string;
  watchId: string;
  sellerId?: string;
  currentStepIndex: number;
  activeAngleId: 'front' | 'back' | 'crown' | 'serial' | 'bracelet' | 'accessories';
  step1_front?: string;
  step2_caseback?: string;
  step3_crown_side?: string;
  step4_reference_serial?: string;
  step5_bracelet_strap?: string;
  step6_accessories?: string;
  capturedImages: {
    front?: string;
    back?: string;
    crown?: string;
    serial?: string;
    bracelet?: string;
    accessories?: string;
    [key: string]: string | undefined;
  };
  stepQualityScores: {
    front?: number;
    back?: number;
    crown?: number;
    serial?: number;
    bracelet?: number;
    accessories?: number;
    [key: string]: number | undefined;
  };
  stepHistory: Array<{
    stepNumber: number;
    angleId: string;
    capturedAt: string;
    quality: number;
    source: 'camera' | 'upload';
  }>;
  accessoriesSkipped: boolean;
  videoEvidence?: string;
  videoDuration?: number;
  videoRecordedAt?: string;
  videoCaptured?: boolean;
  status:
    | 'DRAFT'
    | 'IN_PROGRESS'
    | 'EVIDENCE_COMPLETE'
    | 'AI_INSPECTED'
    | 'UNDER_ADMIN_VERIFICATION'
    | 'APPROVED'
    | 'MORE_EVIDENCE_REQUESTED'
    | 'REJECTED'
    | 'in_progress'
    | 'ready_for_review'
    | 'inspecting'
    | 'completed';
  aiReport?: StructuredAIInspectionReport;
  adminDecision?: 'Approved' | 'Rejected' | 'Additional Evidence Requested';
  adminNotes?: string;
  sellerNotes?: string;
  startedAt?: string;
  createdAt?: string;
  updatedAt: string;
}

export interface TMQCAIEngineInfo {
  engineName: string;
  version: string;
  geminiKeyConfigured: boolean;
  activeModel: string;
  supportedAngles: string[];
  roadmap: {
    nextPhase: string;
    trainingDataset: string;
    specializedModules: string[];
  };
}

export type InsuranceCoverageTier = 'atelier_standard' | 'comprehensive_all_risk' | 'connoisseur_vault';

export interface WatchInsuranceQuote {
  quoteId: string;
  watchId: string;
  tmqcWatchId: string;
  appraisedValue: number;
  monthlyPremium: number;
  annualPremium: number;
  deductible: number;
  tier: InsuranceCoverageTier;
  tierName: string;
  underwriter: string;
  underwriterSyndicate: string;
  coverageInclusions: string[];
  agreedValueProtection: boolean;
  worldwideCoverage: boolean;
  zeroDepreciation: boolean;
}

export interface WatchInsurancePolicy {
  policyId: string;
  policyNumber: string;
  watchId: string;
  tmqcWatchId: string;
  orderId?: string;
  customerId: string;
  customerName: string;
  tier: InsuranceCoverageTier;
  tierName: string;
  underwriter: string;
  appraisedValue: number;
  annualPremium: number;
  monthlyPremium: number;
  deductible: number;
  status: 'Active' | 'Pending Binder' | 'Expired';
  startDate: string;
  expiryDate: string;
  certificateHash: string;
  coverageInclusions: string[];
}



// =============================================================================
// TRUSTMART REPORT COMPLIANCE: TRUST BADGES, SELLER KYC, AI RISK, INVESTIGATION
// =============================================================================

export type TrustBadgeType =
  | 'Seller Verified'
  | 'Listing Verified'
  | 'Evidence Matched'
  | 'Quality Inspected'
  | 'Authenticity Verified'
  | 'Under Review';

export interface ProductTrustBadge {
  badgeId: string;
  type: TrustBadgeType;
  status: 'Active' | 'Pending' | 'Revoked';
  meaning: string;
  eligibilityCondition: string;
  verificationRecordId?: string;
  approvedBy?: string;
  approvedAt?: string;
  reasonForChange?: string;
}

export interface SellerDocument {
  docId: string;
  sellerId: string;
  type: 'Business Registration' | 'Government ID' | 'Tax / GSTIN' | 'Bank Proof';
  fileName: string;
  fileHash: string;
  uploadedAt: string;
  status: 'Pending' | 'Verified' | 'Rejected' | 'Additional Info Requested';
  aiOcrSummary?: string;
  reviewerNotes?: string;
}

export type AIRiskCategory = 'LOW' | 'MEDIUM' | 'HIGH' | 'INSUFFICIENT_EVIDENCE';

export interface AIVerificationResult {
  resultId: string;
  entityType: 'seller_document' | 'product_listing' | 'complaint_evidence';
  entityId: string;
  entityLabel: string;
  riskCategory: AIRiskCategory;
  confidencePercent: number;
  modelVersion: string;
  reasons: string[];
  evidenceReferences: string[];
  ocrConsistency?: string;
  duplicateDetected?: boolean;
  summary: string;
  disclaimer: string;
  createdAt: string;
}

export interface InvestigationCase {
  caseId: string;
  disputeId: string;
  orderId: string;
  watchId: string;
  tmqcWatchId: string;
  sellerId: string;
  customerId: string;
  customerName: string;
  assignedInvestigatorId: string;
  assignedInvestigatorName: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  dueDate: string;
  status: 'Assigned' | 'In Progress' | 'Evidence Review' | 'Report Submitted' | 'Closed';
  checklist: Array<{ id: string; label: string; checked: boolean }>;
  privateNotes: string;
  findings?: string;
  recommendedOutcome?:
    | 'Full Refund'
    | 'Partial Refund'
    | 'Replacement'
    | 'Reject Complaint'
    | 'Request More Evidence';
  recommendationRationale?: string;
  reportSubmittedAt?: string;
  evidenceHashes: Array<{ label: string; sha256: string; verified: boolean }>;
}

export interface CustomerAddress {
  addressId: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}
