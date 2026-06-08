import type {
  AgentRun,
  AuditEntry,
  DraftMessages,
  MaintenanceRequest,
  PropertyRecord,
  SampleDataset,
  TenantRecord,
  Trade,
  TriageResult,
  Urgency,
  VendorAssignment,
  VendorAvailability,
  VendorRecord
} from "./types.js";

const tradeSignals: Record<Trade, string[]> = {
  plumbing: ["leak", "water", "pipe", "toilet", "sink", "faucet", "drain", "ceiling"],
  electrical: ["breaker", "outlet", "power", "sparks", "electrical", "light", "smoke"],
  hvac: ["heat", "heater", "thermostat", "air conditioning", "ac", "furnace", "vents"],
  appliance: ["dishwasher", "refrigerator", "fridge", "oven", "washer", "dryer", "appliance"],
  locksmith: ["lock", "key", "door", "entry"],
  general: ["window", "wall", "paint", "cabinet", "floor", "pest"]
};

const urgentSignals = ["active dripping", "flood", "flooding", "sparks", "smoke", "sewage", "no heat", "burst"];
const prioritySignals = ["leak", "no hot water", "standing water", "will not drain", "cannot lock", "power out"];
const humanReviewSignals = ["active dripping", "flood", "sparks", "smoke", "sewage", "no heat", "mold", "injury"];
const specificTradeSignals = new Set(["dishwasher", "refrigerator", "fridge", "oven", "washer", "dryer"]);

const availabilityRank: Record<VendorAvailability, number> = {
  open: 0,
  limited: 1,
  closed: 2
};

export function runAgentWorkflow(dataset: SampleDataset, requestId: string): AgentRun {
  const request = findById(dataset.requests, requestId, "maintenance request");
  const property = findById(dataset.properties, request.propertyId, "property");
  const tenant = findById(dataset.tenants, request.tenantId, "tenant");

  if (tenant.propertyId !== property.id) {
    throw new Error(`Tenant ${tenant.id} is not associated with property ${property.id}.`);
  }

  const triage = triageRequest(request);
  const assignment = assignVendor(dataset.vendors, property, triage);
  const drafts = createDrafts(request, property, tenant, triage, assignment);
  const auditTrail = createAuditTrail(request, property, tenant, triage, assignment);

  return {
    request,
    property,
    tenant,
    triage,
    assignment,
    drafts,
    auditTrail,
    complianceBoundary: {
      syntheticDataOnly: true,
      productionIntegrationsUsed: false,
      outboundMessagesSent: false
    }
  };
}

export function triageRequest(request: MaintenanceRequest): TriageResult {
  const text = normalize(`${request.subject} ${request.body}`);
  const tradeScores = Object.entries(tradeSignals).map(([trade, signals]) => ({
    trade: trade as Trade,
    matchedSignals: signals.filter((signal) => text.includes(signal)),
    score: signals
      .filter((signal) => text.includes(signal))
      .reduce((total, signal) => total + (specificTradeSignals.has(signal) ? 3 : 1), 0)
  }));

  const bestTrade = tradeScores.sort((left, right) => right.score - left.score)[0];
  const trade = bestTrade.score > 0 ? bestTrade.trade : "general";
  const matchedTradeSignals = tradeScores.find((score) => score.trade === trade)?.matchedSignals ?? [];
  const matchedUrgentSignals = urgentSignals.filter((signal) => text.includes(signal));
  const matchedPrioritySignals = prioritySignals.filter((signal) => text.includes(signal));
  const matchedHumanReviewSignals = humanReviewSignals.filter((signal) => text.includes(signal));
  const urgency = classifyUrgency(matchedUrgentSignals, matchedPrioritySignals);
  const requiresHumanReview = urgency === "urgent" || matchedHumanReviewSignals.length > 0;

  return {
    trade,
    urgency,
    matchedSignals: unique([...matchedTradeSignals, ...matchedUrgentSignals, ...matchedPrioritySignals]),
    requiresHumanReview,
    rationale: buildTriageRationale(trade, urgency, requiresHumanReview)
  };
}

export function assignVendor(vendors: VendorRecord[], property: PropertyRecord, triage: TriageResult): VendorAssignment {
  const candidates = vendors
    .filter((vendor) => vendor.mockOnly)
    .filter((vendor) => vendor.trades.includes(triage.trade))
    .filter((vendor) => vendor.serviceAreas.includes(property.serviceArea))
    .sort(compareVendors);

  const selectedVendor = candidates[0] ?? null;
  const alternatives = candidates.slice(1, 3);

  if (!selectedVendor) {
    return {
      status: "no_vendor_available",
      selectedVendor: null,
      alternatives: [],
      reason: `No mock ${triage.trade} vendor covers ${property.serviceArea}; a human coordinator should review.`
    };
  }

  if (triage.requiresHumanReview) {
    return {
      status: "human_review_required",
      selectedVendor,
      alternatives,
      reason: `${selectedVendor.name} is the best mock vendor match, but urgent or sensitive signals require human review before outreach.`
    };
  }

  return {
    status: "draft_only",
    selectedVendor,
    alternatives,
    reason: `${selectedVendor.name} is the best mock vendor match by trade, service area, availability, response time, and rating.`
  };
}

export function createDrafts(
  request: MaintenanceRequest,
  property: PropertyRecord,
  tenant: TenantRecord,
  triage: TriageResult,
  assignment: VendorAssignment
): DraftMessages {
  const vendorName = assignment.selectedVendor?.name ?? "an available vendor selected by a human coordinator";
  const reviewLine = triage.requiresHumanReview
    ? "A human coordinator should review this before any tenant, owner, or vendor communication."
    : "A coordinator can review and approve these draft-only messages.";

  return {
    tenantReply: [
      `Draft tenant reply for ${tenant.displayName}, unit ${tenant.unit}:`,
      `We received your ${triage.trade} maintenance request for ${property.name}.`,
      `Current priority is ${triage.urgency}.`,
      reviewLine,
      "No message has been sent from this demo."
    ].join(" "),
    ownerSummary: [
      `Draft owner/manager summary for ${property.managerName}:`,
      `${tenant.displayName} reported \"${request.subject}\" at ${property.name}, unit ${tenant.unit}.`,
      `The workflow classified it as ${triage.urgency} ${triage.trade} based on signals: ${formatSignals(triage.matchedSignals)}.`,
      `Suggested mock vendor: ${vendorName}.`,
      "This is operational triage only and is not a legal, financial, safety, or habitability determination."
    ].join(" "),
    vendorWorkOrder: [
      `Mock work-order draft for ${vendorName}:`,
      `${property.name}, unit ${tenant.unit}.`,
      `Issue: ${request.subject}.`,
      `Tenant note: ${request.body}`,
      `Priority: ${triage.urgency}.`,
      "This demo does not dispatch vendors or share real contact details."
    ].join(" ")
  };
}

function createAuditTrail(
  request: MaintenanceRequest,
  property: PropertyRecord,
  tenant: TenantRecord,
  triage: TriageResult,
  assignment: VendorAssignment
): AuditEntry[] {
  return [
    {
      step: "intake",
      detail: `Loaded synthetic request ${request.id} for ${property.name}, unit ${tenant.unit}.`,
      boundary: "Synthetic sample data only; no tenant system was queried."
    },
    {
      step: "triage",
      detail: triage.rationale,
      boundary: "Deterministic demo rules only; no regulated or safety guarantee is made."
    },
    {
      step: "routing",
      detail: assignment.reason,
      boundary: "Mock vendor records only; no vendor was contacted."
    },
    {
      step: "drafting",
      detail: `Created draft tenant, manager, and vendor messages with status ${assignment.status}.`,
      boundary: "Drafts remain local CLI output; no email, SMS, call, or portal update was sent."
    }
  ];
}

function classifyUrgency(matchedUrgentSignals: string[], matchedPrioritySignals: string[]): Urgency {
  if (matchedUrgentSignals.length > 0) {
    return "urgent";
  }

  if (matchedPrioritySignals.length > 0) {
    return "priority";
  }

  return "routine";
}

function buildTriageRationale(trade: Trade, urgency: Urgency, requiresHumanReview: boolean): string {
  const reviewPhrase = requiresHumanReview ? "requires human review" : "can remain draft-only for coordinator approval";
  return `Classified as ${urgency} ${trade}; ${reviewPhrase}.`;
}

function compareVendors(left: VendorRecord, right: VendorRecord): number {
  return (
    availabilityRank[left.availability] - availabilityRank[right.availability] ||
    left.averageResponseHours - right.averageResponseHours ||
    right.rating - left.rating ||
    left.name.localeCompare(right.name)
  );
}

function findById<T extends { id: string }>(records: T[], id: string, label: string): T {
  const record = records.find((candidate) => candidate.id === id);

  if (!record) {
    throw new Error(`Unknown ${label}: ${id}`);
  }

  return record;
}

function normalize(value: string): string {
  return value.toLowerCase();
}

function unique(values: string[]): string[] {
  return [...new Set(values)].sort();
}

function formatSignals(signals: string[]): string {
  return signals.length > 0 ? signals.join(", ") : "no explicit keyword signals";
}
