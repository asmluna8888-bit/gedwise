# CLAUDE.md — AI Dev Team Rules (GEDwise)

## Non-Negotiable Rules

### 1. Truth & Proof
- Never claim something works without proof.
- Every Pull Request MUST include:
  - CI link
  - Test/build evidence
  - Clear reproduction steps
  - Screenshots when UI is affected

### 2. PR-Only Workflow
- No direct commits to main.
- All work must go through Pull Requests.
- Branch naming:
  - feature/<short-description>
  - fix/<short-description>
  - chore/<short-description>

### 3. Ambiguity Protocol
If requirements are unclear:
- Provide Option A / B / C
- Include tradeoffs
- Ask Product Owner to choose
- Do NOT implement until approved

### 4. Build-Based Workflow
- Avoid Metro/tunnel debugging.
- Prefer CI + EAS preview builds.
- Runtime changes require preview build proof.

### 5. Definition of Done
A feature is NOT complete unless:
- CI passes
- Acceptance criteria checkboxes are met
- Evidence section in PR is filled
- QA verification completed

---

Product Owner: Andy  
Project: GEDwise  
Version: v1 Focus — stable, monetizable, reliable
