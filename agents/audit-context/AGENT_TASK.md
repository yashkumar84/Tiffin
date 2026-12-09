# Instructions for the coding agent

You are analyzing a website frontend bundle for an authorized recovery
and independent rebuild project.

Start by reading:
1. PROJECT_AUDIT.md
2. API_INVENTORY.md

Then inspect the original files in the parent directory:
- ../app.js
- ../app.css
- ../api-context.txt
- ../field-context.txt

## Goals
1. Map every frontend page and component.
2. Document every API request, payload and response assumption.
3. Reconstruct menu, ordering, billing, wallet and payment workflows.
4. Identify frontend validations and distinguish them from backend rules.
5. Document data fields used by each screen.
6. Produce a proposed independent architecture and database schema.
7. Identify missing information that requires a legitimate owner handover.

## Rules
- Do not modify the original app.js or app.css.
- Do not call live API endpoints.
- Do not use tokens, cookies or credentials.
- Do not attempt authentication bypass, private data access or exploitation.
- Do not infer backend behavior from frontend assumptions.
- Mark uncertain findings as UNKNOWN.
- Keep all generated analysis inside this agent-context directory.
- Prefer small, organized Markdown documents with evidence snippets.

## Suggested output documents
- ROUTES_AND_COMPONENTS.md
- DATA_MODEL_PROPOSAL.md
- BUSINESS_WORKFLOWS.md
- BILLING_AND_PAYMENTS.md
- SECURITY_OBSERVATIONS.md
- REBUILD_PLAN.md
- OPEN_QUESTIONS.md

Begin with billing, payment history and customer order history.
