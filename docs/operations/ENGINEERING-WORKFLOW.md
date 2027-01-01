# Engineering Workflow for Every Feature

Use this sequence for every feature or milestone.

## 1. Understand
- Read `AGENTS.md`.
- Read relevant product/module/security/architecture docs.
- Inspect the actual code paths and dependencies.
- Identify what already exists and what can be reused.

## 2. Research
- Open the latest official documentation for each relevant framework/provider.
- Check current package version and compatibility.
- Check API deprecations, security notes, plan limits and pricing.
- Record sources, date and versions checked.
- Do not rely on outdated tutorials.

## 3. Plan
Present:
- User workflow.
- Files/modules likely to change.
- Data model/API changes.
- Security and authorization.
- External dashboard actions.
- UI structure and responsive behaviour.
- Tests.
- Deployment and rollback considerations.

Wait for approval when scope, architecture, schema or external paid configuration changes materially.

## 4. External setup
List each non-code task separately with manual browser steps. Identify secrets and never ask for them in chat.

## 5. Implement
- Small incremental changes.
- Type-safe and validated boundaries.
- Server-side authorization.
- Reuse existing patterns.
- No speculative dependencies.
- Update documentation/ADR if decision changes.

## 6. Validate
Run existing lint, typecheck, unit/integration/E2E tests and build. Do not invent scripts. Test positive, negative, permission and failure paths.

## 7. UI review
Inspect owner screenshots or research appropriate patterns. Capture and inspect desktop/tablet/mobile screenshots, including loading/error/empty/success states.

## 8. Deploy
Deploy preview, configure its external redirect/webhook URLs if necessary, and test. Obtain approval before production promotion. Run production smoke tests after release.

## 9. Report
State implementation, files, sources checked, tests, screenshots, external setup, deployment, risks, known limitations and next milestone.
