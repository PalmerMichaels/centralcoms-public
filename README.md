# CentralComs Public Clean-Room Demo

This is a clean-room TypeScript CLI demo inspired by the public high-level description of CentralComs: AI agents for property management. It demonstrates a synthetic property-operations workflow from tenant maintenance intake through triage, mock vendor routing, draft communication, and audit logging.

## What It Does

- Loads synthetic properties, tenants, vendors, and maintenance requests.
- Classifies each request by trade and urgency with deterministic rules.
- Suggests a mock vendor based on trade, service area, availability, response time, and rating.
- Generates draft-only tenant, manager, and vendor messages.
- Prints an audit trail explaining every step and clean-room boundary.

## Clean-Room And Non-Regulated Disclaimer

This project does not copy proprietary source, private data, trademarks, logos, branding, marketing copy, visual design, or assets. All data is synthetic.

This demo is not a production property-management, legal, financial, safety, habitability, emergency, telephony, SMS, email, payment, or vendor-dispatch system. It does not send real messages, make real calls, create real work orders, access real property-management systems, or guarantee outcomes. Urgent scenarios are marked for human review instead of automated dispatch.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
```

## Run The Demo

Run all synthetic requests:

```bash
npm start
```

Run one request:

```bash
npm start -- --request req-1001
```

Print JSON output:

```bash
npm start -- --json
```

## Validation

```bash
npm test
npm run check
```

Both commands compile the TypeScript project and run the Node test suite.

## Project Structure

- `PLAN.md` - clean-room scope and milestones.
- `src/sampleData.ts` - synthetic seed data for properties, tenants, vendors, and requests.
- `src/workflow.ts` - workflow engine for triage, routing, drafts, and audit logging.
- `src/index.ts` - CLI entry point.
- `src/workflow.test.ts` - validation tests.
