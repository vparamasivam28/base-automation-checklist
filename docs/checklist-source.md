# Checklist content and scoring

## Source

The interactive checklist transcribes all 47 numbered opportunities in the user-supplied 12-page **Automation checklist pdf base (1).pdf**. The original PDF is preserved separately and remains the download deliverable. The PDF is image-based: numbered workflows were read from rendered pages, supported by OCR, and checked visually on pages 4–11.

| App section | Original numbered items | PDF pages |
| --- | --- | --- |
| Order management | 1–9 | 4 |
| Shipping and couriers | 10–13 | 5 |
| Inventory and purchasing | 14–22 | 5–6 |
| Listing and channel sync | 23–27 | 6–7 |
| Warehouses and routing | 28–32 | 7 |
| Reporting and operational visibility | 33–38 | 8 |
| Advanced automation and integrations | 39–43 | 8–9 |
| Bonus automations | 44–47 | 9–11 |

The original PDF repeats the heading “Inventory & Purchase Automation” above items 28–32, 33–38 and 39–43. The app gives these groups descriptive headings without removing or changing their numbered workflows. Titles are faithful to the source; whitespace and dash typography are normalised. Short descriptions summarise each workflow. Recommendations are editorial starting points rather than quotations from the PDF, implementation guarantees or quantified savings.

Item 42 is retained as the source describes it (“One-click migration from previous integrator”). The description and recommendation ask visitors to review migration readiness; they do not repeat the PDF’s unverified guarantees of zero downtime or business continuity. Visitors who are not migrating can answer N/A.

## Score

This is a self-reported checklist score, not an industry benchmark or proof that a workflow is implemented correctly.

- Fully automated: 1.
- Partially automated: 0.5.
- Manual: 0.
- Not applicable: excluded from the denominator.
- Unanswered: excluded and reported through coverage; never silently treated as manual.
- No applicable answers: `score: null`, including an all-N/A completed checklist.

Each unique capability has one equal weight. Source items **38 and 46** both describe inventory velocity and automated reordering; they remain separate numbered questions but share `inventory-velocity-reordering`. Applicable answers within this repeated capability are averaged first, then that capability receives one overall weight. A complete applicable checklist therefore covers **47 questions and 46 weighted capabilities**. Conflicting responses to 38 and 46 average to the midpoint; N/A and missing answers are not included in that average.

Partly overlapping workflows with distinct actions remain separate: item 33 reviews return patterns, while item 44 adds claims and reimbursement handling; item 18 triggers POs at stock thresholds, while items 38/46 incorporate movement analysis and slow-stock actions. This grouping is a disclosed editorial scoring choice, not a statistical model.

Category scores use the applicable answered capabilities in that category. The overall score is calculated from all unique capabilities directly, **not** by averaging category percentages. A result is final only after all 47 questions have an answer, including N/A where appropriate; scores before then are provisional.

The descriptive bands are 0–25 manual-first, 26–50 early automation, 51–75 partially automated, 76–90 advanced, and 91–100 highly automated. These are product labels, not validated industry thresholds.

## Suggested starting points

Recommendations prefer manual over partial workflows and use the original checklist order as a stable tie-breaker. The first three different capabilities are shown. They do not claim to rank financial impact: the assessment does not collect the volumes, costs or effort needed to estimate savings. Review these suggestions with the operations team before deciding an implementation order.

## Verification

`src/lib/scoring.test.ts` verifies the numbered source count, section counts, N/A handling, empty and incomplete answers, partial weights, duplicate normalisation, recommendation deduplication, corrupted saved input and score-band boundaries.
