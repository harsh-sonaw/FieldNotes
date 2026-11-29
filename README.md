# FIELDNOTES — Architecture & Design Study Studio

A responsive, static learning website built from the **Architecture & Design Comprehensive Study Syllabus** PDF.

## Included chapters

1. Exterior Architecture
2. Interior Designing
3. Building Bye-Laws and Development Regulations
4. Sustainable Architecture
5. Active and Passive Design Strategies
6. Technical Documentation, Software and Professional Practice
7. Practical Projects and Portfolio
8. Suggested 12-Week Study Plan
9. Reference Sources and Study Material

All section headings, subheadings, learning topics, practice briefs, weekly outputs and source guidance from the PDF are represented in the website content data (`data.js` / `data.json`).

## Interaction features

- **Liquid cursor reveal** — soft cursor aura and focus point on pointer devices.
- **3D page flythrough** — perspective transition when moving between chapters.
- **Object click momentum** — pointer-responsive architectural massing object and rotating subject cards.
- **Genie scroll** — content reveals with a soft lift and focus transition as it enters view.
- **Hyperspace tunnel** — animated vanishing-point star field on the home hero.
- **Click-path reveal** — animated path trace during navigation.
- **Cylinder carousel** — five core subjects arranged around a rotating 3D cylinder.
- **Agentic-style build** — adaptive local study-path builder that reorders syllabus blocks using the learner's selected focus, level and weekly time. It runs locally and does not call an external AI service.
- **Study tools** — full syllabus search, topic completion tracking, chapter progress and 12-week progress tracking.

## Run locally

1. Extract the ZIP file.
2. Open `index.html` in a modern browser.
3. No build step, backend, package installation or API key is required.

For best rendering, use a current version of Chrome, Edge, Firefox or Safari. The optional Google Fonts import improves typography when internet access is available; sensible system-font fallbacks are included.

## Notes

- Topic progress and completed weeks are stored in the browser's local storage on that device.
- The planner is a rule-based learning-path builder, not a live AI agent.
- Building regulation content is a study checklist only. Always verify the current official regulations and amendments for the project's specific authority and location.
- `architecture_design_study_syllabus.pdf` is included as the source syllabus.
