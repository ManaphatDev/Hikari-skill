# UI Research

Research exists to change a design decision. Start from the decision, pick the cheapest method that can change it, and keep evidence separate from assumptions.

If the session also has dedicated research skills installed (for example a `design:user-research` or `design:research-synthesis` skill), use them for depth; this skill keeps research tied to the Hikari flow (`flows` → wireframes → `review`). Templates: `references/templates.md`.

## 1. Frame

Write before choosing a method:
- **Decision to make**: "Should returns start from the order page or from Help?"
- **What we believe now** (assumptions, marked as such) and **what would change our mind**.
- **Who**: segment(s) and how to reach them. **When**: deadline for the decision.

## 2. Choose the method

| Question type | Method | Typical size | Output |
|---|---|---|---|
| Why do people do X; what are their needs? | Interviews (generative) | 5–8 per segment | Needs, pains, language, JTBD |
| Can people complete the task with this design? | Moderated usability test | ~5 per segment per round [guide: Nielsen] | Task success, issues by severity |
| Which of two designs performs better at scale? | A/B test, analytics | Needs traffic and a power calculation | Metric difference with confidence |
| How do people group our content? | Card sort (open/closed), tree test | 15–30+ for quantitative patterns [practice] | IA groupings, findability |
| How common is a need or opinion? | Survey | Depends on population and precision | Proportions; never "why" |
| What happens over days or in the field? | Diary study, field visit | 5–15 | Context, workarounds |
| Where do people drop off now? | Funnel analytics, session data | All traffic | Drop-off points to investigate qualitatively |

Rules: qualitative methods find problems and reasons; quantitative methods measure size. Five users per round finds many of the big usability problems in one design; run several small rounds rather than one big one.

## 3. Run it well

- **Interviews**: ask about past behavior ("Tell me about the last time you…"), not hypotheticals ("Would you use…"). No leading questions. Let silences run.
- **Usability tests**: realistic task scenarios without UI words in them ("You ordered the wrong size; get it changed", not "Click Returns"). Think-aloud. Don't help; note where they get stuck.
- **Metrics per task**: completion (yes / with help / no), time on task, errors, and a post-task ease rating (Single Ease Question, 1–7). Report numbers with the sample size.
- **Ethics and privacy**: informed consent, recording consent, minimal personal data, anonymize quotes, follow local privacy law (e.g., GDPR, Thailand's PDPA). Pay participants fairly.
- **Thai and other local markets**: run sessions in the participants' language; recruit across the device and connectivity range the product actually serves.

## 4. Synthesize

1. Notes → one observation per sticky (quote, behavior, or metric; with participant ID).
2. Affinity grouping → themes.
3. Themes → **insights**: "Users [behavior] because [reason], which means [design implication]".
4. Insights → **opportunities** ("How might we…") → design changes, each tied back to evidence.
5. Rate confidence: how many participants, which segments, any contradicting evidence.

## 5. Models from the evidence

- **Persona**: built from research, not invented. Goals, context, behaviors, pains, quotes, and the evidence count. A **proto-persona** made from assumptions is allowed only when labeled as such and scheduled for validation.
- **Jobs to be done**: "When [situation], I want to [motivation], so I can [outcome]."
- **Journey map**: stages × actions, thoughts, feelings, pain points, opportunities, for one persona and one scenario; mark which points are observed vs assumed.

## 6. Hand-off

Feed the result into the build skills:
- Insights and JTBD → the brief in `flows` §1 and the reference research.
- Usability issues → review format (where / observed / why / fix / severity), so design and research share one backlog.
- Re-test changed flows in the next round with the same tasks to show improvement.
