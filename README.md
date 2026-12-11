# CareShield HealthTech — TTTN3133 Secure Programming

Semester I 2026/2027 · Group project website and demonstration materials

## Contents

- `index.html` — responsive group e-Portfolio.
- `assets/` — architecture and STRIDE reference images; Member 1–3 demo links, attack flow diagrams, Member 2 and Member 3 source packages and Member 3 report.
- `examples/` — illustrative Member 4 vulnerable and secure patterns for Flaw 5 secrets and Flaw 6 API/CORS, including a separate downloadable code bundle.
- `docs/SAST-REPORT.md` — preliminary manual static source review with its scope and limitations.
- `docs/MEMBER4-DEMO-GUIDE.md` — complete Member 4 code, recording steps, English narration, and Chinese cues.
- `SHARE-README.txt` — quick sharing notes.

## Local preview

Open `index.html` in a modern browser. Keep `assets/`, `examples/`, and `docs/` alongside it so the images, video, downloads, and report links work.

## Example code notes

The Flaw 5 and Flaw 6 examples are educational patterns, not a complete production backend. The Member 4 localhost demos use Express, `cors`, and `jsonwebtoken`; their secure API returns a synthetic response and demonstrates JWT validation, scope checks, input validation, and an explicit CORS allowlist. CORS is a browser policy and is not a substitute for authentication or authorization.

## Publish for teammates

Upload all files and folders to your group's repository. For GitHub Pages, choose **Settings → Pages → Deploy from a branch**, then select the default branch and `/ (root)`. Share the Pages URL once deployment completes. Do not publish real credentials, patient data, or private videos in a public repository.

## Before submission

Replace member name and matric placeholders, add Member 4 video links, insert the group's real repository/report URLs, and run the approved SAST tool against the complete repository. Update the report with the scanner name/version, date, commit, findings, and remediation evidence.



