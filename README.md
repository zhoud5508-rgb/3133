# CareShield HealthTech — TTTN3133 Secure Programming

Semester I 2026/2027 · Group project website and demonstration materials

## Contents

- `index.html` — responsive group e-Portfolio.
- `assets/` — HealthTech architecture diagram and STRIDE matrix reference image. Member 1's video and original Flaw 1 server files are not included pending confirmation that all sample data is synthetic.
- `examples/` — illustrative Member 4 vulnerable and secure patterns for Flaw 5 secrets and Flaw 6 API/CORS.
- `docs/SAST-REPORT.md` — preliminary manual static source review with its scope and limitations.
- `docs/MEMBER4-VIDEO-SCRIPT.md` — suggested presentation sequence and narration for Member 4 Flaw 5/6 recordings.
- `SHARE-README.txt` — quick sharing notes.

## Local preview

Download the repository as a ZIP from GitHub and open `index.html` in a modern browser. Keep `assets/`, `examples/`, and `docs/` alongside it so the images, code examples, and report links work.

## Example code notes

The Flaw 5 and Flaw 6 examples are educational patterns, not a complete production backend. The secure API example expects Express, `cors`, `jsonwebtoken`, an application-specific `createPharmacyOrder` function, and environment variables supplied by deployment. CORS is a browser policy and is not a substitute for authentication or authorization.

## Publish for teammates

This repository is private. Add teammates as repository collaborators if they need access. GitHub Pages may require repository visibility/plan settings; confirm access before publishing. Do not publish real credentials, patient data, or unverified demo media.

## Before submission

Replace member name and matric placeholders, add Member 2–4 video links, insert the group's real repository/report URLs, and run the approved SAST tool against the complete repository. Update the report with the scanner name/version, date, commit, findings, and remediation evidence.



