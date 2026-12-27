# ONPOINT AI — Model Evaluation Protocol

## Goal
Select the model and orchestration approach that best preserves automotive design intent while producing aesthetically strong, differentiated concepts.

## Test set
Create a fixed benchmark of at least 30 automotive briefs:
- 8 proportion/stance-sensitive SUV and sedan briefs
- 6 sports/performance vehicle briefs
- 6 off-road/concept mobility briefs
- 5 brand-language translation briefs
- 5 reference-led form translation briefs

Each case must include the brief, explicit keep/change/avoid constraints, 1–4 licensed reference images, and an expert reference assessment.

## Scoring rubric (1–5)
| Dimension | Weight | What to judge |
|---|---:|---|
| Aesthetic quality | 25% | Whole-vehicle stance, proportion, volume and surface quality |
| Intent adherence | 20% | Required features and constraints followed |
| Originality | 20% | Distinct design hypothesis, not generic style transfer |
| Automotive plausibility | 15% | Wheelbase, overhangs, cabin/package and component logic |
| Reference translation | 10% | Transfers principles without copying source |
| Image finish | 10% | Composition, material, lighting and detail quality |

## Experiment controls
- Same brief, references, aspect ratio, number of candidates, and evaluation panel.
- Record provider/model/version, prompt, parameters, latency, errors, and estimated cost.
- Blind-rank outputs with at least two automotive designers; resolve large score gaps through review.
- Keep prompt and seed/settings where provider supports reproducibility.
- Compare multiple model families; do not assume a single provider is best.

## Release gates
- No critical constraint violations in accepted outputs.
- Median aesthetic score >= 4/5 on the benchmark.
- At least 70% of briefs produce one candidate rated >= 4/5 for intent adherence.
- Cost and latency are within a project-approved budget.
- Human designer approval remains mandatory.
