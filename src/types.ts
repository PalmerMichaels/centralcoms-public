export type Channel = "portal" | "email";

export type Trade =
  | "plumbing"
  | "electrical"
  | "hvac"
  | "appliance"
  | "locksmith"
  | "general";

export type Urgency = "routine" | "priority" | "urgent";

export type VendorAvailability = "open" | "limited" | "closed";

export interface PropertyRecord {
  id: string;
  name: string;
  city: string;
  state: string;
  serviceArea: string;
  managerName: string;
}

export interface TenantRecord {
  id: string;
  displayName: string;
  propertyId: string;
  unit: string;
  preferredChannel: Channel;
}

export interface MaintenanceRequest {
  id: string;
  tenantId: string;
  propertyId: string;
  receivedAt: string;
  channel: Channel;
  subject: string;
  body: string;
}

export interface VendorRecord {
  id: string;
  name: string;
  trades: Trade[];
  serviceAreas: string[];
  availability: VendorAvailability;
  averageResponseHours: number;
  rating: number;
  mockOnly: true;
}

export interface SampleDataset {
  properties: PropertyRecord[];
  tenants: TenantRecord[];
  vendors: VendorRecord[];
  requests: MaintenanceRequest[];
}

export interface TriageResult {
  trade: Trade;
  urgency: Urgency;
  matchedSignals: string[];
  requiresHumanReview: boolean;
  rationale: string;
}

export interface VendorAssignment {
  status: "draft_only" | "human_review_required" | "no_vendor_available";
  selectedVendor: VendorRecord | null;
  alternatives: VendorRecord[];
  reason: string;
}

export interface DraftMessages {
  tenantReply: string;
  ownerSummary: string;
  vendorWorkOrder: string;
}

export interface AuditEntry {
  step: string;
  detail: string;
  boundary: string;
}

export interface AgentRun {
  request: MaintenanceRequest;
  property: PropertyRecord;
  tenant: TenantRecord;
  triage: TriageResult;
  assignment: VendorAssignment;
  drafts: DraftMessages;
  auditTrail: AuditEntry[];
  complianceBoundary: {
    syntheticDataOnly: true;
    productionIntegrationsUsed: false;
    outboundMessagesSent: false;
  };
}
