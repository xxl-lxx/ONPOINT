# ONPOINT AI — Concept Creation Studio PRD (V0.1)

## Product intent
Build an automotive-native creative development environment, not a generic text-to-image wrapper. The first release prioritizes concept quality, aesthetic exploration, and traceable creative decisions.

## Primary users
- Automotive exterior/interior designers
- Design leads and creative directors
- Design strategy and advanced concept teams

## Seven-stage workflow
1. **Project Brief** — vehicle class, market, target user, usage scenario, design objective, constraints.
2. **Design Opportunity** — evidence-backed opportunity hypotheses across proportion, form, brand, and experience.
3. **Inspiration Lab** — image/reference ingestion, source metadata, visual tags, transferable design attributes.
4. **Design Translation** — theme, emotional territory, form principles, proportion/volume/surface/graphic translation.
5. **Concept Exploration** — parallel creative hypotheses and model-routed image generation.
6. **Design Refinement** — branch from selected concepts; preserve locked attributes; refine proportion, stance, volumes, and details.
7. **Design Evaluation** — weighted expert rubric, qualitative rationale, selection and next-step decisions.

Stages are navigable, revisitable, and branchable. They are not a forced linear wizard. Shared project context must persist across stages.

## V0.1 interaction scope
- Dark, three-column desktop workspace: workflow navigation, stage canvas, design assistant.
- Editable project brief and design constraints.
- Local image reference upload and preview (maximum 12 in prototype).
- Selectable design themes and creative style.
- Innovation intensity and candidate count controls.
- Generation task configuration with explicit pending-provider status.
- Local project snapshot save.
- Design evaluation rubric and written review.

## Non-goals for V0.1
- Claiming real image generation before provider credentials and backend orchestration exist.
- CAD/NURBS output or production engineering validation.
- Automated competitor research without cited source ingestion.
- Enterprise RBAC, billing, team collaboration, and asset licensing workflow.

## Quality principles
1. Design intent before prompt expansion.
2. Automotive proportion and stance before decorative detail.
3. Distinct hypotheses, not superficial style variations.
4. Explicit preserve/change/avoid constraints.
5. Human design judgment remains authoritative.
6. Every output traces to brief, references, model, parameters, and parent version.

## Initial evaluation rubric
- Form aesthetics: 25%
- Creative originality: 20%
- Design-intent adherence: 20%
- Brand/product fit: 15%
- Structural plausibility: 10%
- Visual finish: 10%

Scores are decision support, not objective truth. Require rationale and designer override.

## Acceptance criteria
- User can navigate all seven stages and return to earlier stages.
- Project brief and constraints remain editable.
- Multiple image references can be added and previewed.
- Theme/style/innovation/count can be configured.
- A generation task record is created with a unique ID and clearly states provider status.
- Project state can be saved locally.
- Evaluation dimensions and written decision can be recorded.
- UI does not represent placeholder analysis or generation as completed AI work.
