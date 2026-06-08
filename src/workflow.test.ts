import assert from "node:assert/strict";
import test from "node:test";
import { sampleDataset } from "./sampleData.js";
import { assignVendor, runAgentWorkflow, triageRequest } from "./workflow.js";

test("urgent maintenance requests require human review and stay draft-only", () => {
  const run = runAgentWorkflow(sampleDataset, "req-1001");

  assert.equal(run.triage.trade, "plumbing");
  assert.equal(run.triage.urgency, "urgent");
  assert.equal(run.triage.requiresHumanReview, true);
  assert.equal(run.assignment.status, "human_review_required");
  assert.equal(run.assignment.selectedVendor?.id, "vendor-pipewise");
  assert.equal(run.complianceBoundary.syntheticDataOnly, true);
  assert.equal(run.complianceBoundary.productionIntegrationsUsed, false);
  assert.equal(run.complianceBoundary.outboundMessagesSent, false);
  assert.match(run.drafts.tenantReply, /No message has been sent/);
});

test("routine appliance requests select the best mock vendor for the service area", () => {
  const run = runAgentWorkflow(sampleDataset, "req-1002");

  assert.equal(run.triage.trade, "appliance");
  assert.equal(run.triage.urgency, "priority");
  assert.equal(run.triage.requiresHumanReview, false);
  assert.equal(run.assignment.status, "draft_only");
  assert.equal(run.assignment.selectedVendor?.id, "vendor-homefix");
  assert.match(run.assignment.reason, /mock vendor match/);
});

test("hvac no-heat requests are escalated for review without production dispatch", () => {
  const run = runAgentWorkflow(sampleDataset, "req-2001");

  assert.equal(run.triage.trade, "hvac");
  assert.equal(run.triage.urgency, "urgent");
  assert.equal(run.assignment.status, "human_review_required");
  assert.equal(run.assignment.selectedVendor?.id, "vendor-comfort-loop");
  assert.match(run.auditTrail.map((entry) => entry.boundary).join(" "), /no vendor was contacted/i);
});

test("unknown requests fail clearly", () => {
  assert.throws(() => runAgentWorkflow(sampleDataset, "req-missing"), /Unknown maintenance request/);
});

test("vendor assignment reports when no mock vendor covers the property", () => {
  const property = { ...sampleDataset.properties[0], serviceArea: "outside-coverage" };
  const triage = triageRequest(sampleDataset.requests[1]);
  const assignment = assignVendor(sampleDataset.vendors, property, triage);

  assert.equal(assignment.status, "no_vendor_available");
  assert.equal(assignment.selectedVendor, null);
  assert.match(assignment.reason, /human coordinator should review/);
});
