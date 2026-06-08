# CentralComs Clean-Room Implementation Plan

## Assigned Company

CentralComs - AI agents for property management.

## Clean-Room Scope

This repository will implement a small public TypeScript demo that models a property-management agent workflow at a high level using only synthetic data and mock integrations. The app will not copy proprietary source, branding, marketing copy, visual design, private data, or assets. It will not contact tenants, owners, vendors, PMS systems, payment systems, telephony providers, SMS providers, or emergency services.

The demo will focus on non-regulated operational coordination:

- Intake synthetic tenant maintenance messages.
- Classify urgency and required trade using deterministic rules.
- Create recommended next actions and safe communication drafts.
- Route work to mock vendors based on trade, coverage, and availability.
- Produce a mock audit trail that explains each decision.

The demo will explicitly avoid:

- Legal, financial, housing-rights, insurance, or safety guarantees.
- Real tenant, landlord, property, vendor, call, SMS, email, payment, or credential data.
- Production integrations or access-control bypasses.
- Emergency dispatch; urgent scenarios will recommend human escalation only.

## Milestones

1. Create a minimal TypeScript CLI project with build, start, test, and check scripts.
2. Add synthetic properties, tenants, vendors, and maintenance requests as sample data.
3. Implement an end-to-end workflow engine for intake, triage, routing, message drafting, and audit logging.
4. Add tests that validate routing, urgency handling, mock integration boundaries, and output shape.
5. Add a README with setup steps, demo commands, sample output description, and clean-room/non-regulated disclaimers.
6. Run validation locally, commit to `main`, and push to `origin main`.
