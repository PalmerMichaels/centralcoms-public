import { sampleDataset } from "./sampleData.js";
import { runAgentWorkflow } from "./workflow.js";
import type { AgentRun } from "./types.js";

const args = process.argv.slice(2);
const requestId = getArgValue(args, "--request") ?? getArgValue(args, "-r");
const outputJson = args.includes("--json");
const requestIds = requestId ? [requestId] : sampleDataset.requests.map((request) => request.id);
const runs = requestIds.map((id) => runAgentWorkflow(sampleDataset, id));

if (outputJson) {
  console.log(JSON.stringify(runs, null, 2));
} else {
  printRuns(runs);
}

function printRuns(runsToPrint: AgentRun[]): void {
  console.log("CentralComs clean-room property operations agent demo");
  console.log("Synthetic data only. Mock integrations only. No messages, calls, payments, or work orders are sent.");

  for (const run of runsToPrint) {
    const selectedVendor = run.assignment.selectedVendor?.name ?? "none";

    console.log("\n---");
    console.log(`Request: ${run.request.id} - ${run.request.subject}`);
    console.log(`Property: ${run.property.name}, unit ${run.tenant.unit}`);
    console.log(`Triage: ${run.triage.urgency} ${run.triage.trade}`);
    console.log(`Signals: ${run.triage.matchedSignals.join(", ") || "none"}`);
    console.log(`Assignment: ${run.assignment.status} - ${selectedVendor}`);
    console.log(`Reason: ${run.assignment.reason}`);
    console.log("Tenant Draft:");
    console.log(run.drafts.tenantReply);
    console.log("Audit Trail:");

    for (const entry of run.auditTrail) {
      console.log(`- ${entry.step}: ${entry.detail} Boundary: ${entry.boundary}`);
    }
  }
}

function getArgValue(argsToRead: string[], name: string): string | undefined {
  const index = argsToRead.indexOf(name);

  if (index === -1) {
    return undefined;
  }

  const value = argsToRead[index + 1];

  if (!value || value.startsWith("-")) {
    throw new Error(`${name} requires a request id.`);
  }

  return value;
}
