# Preliminary SAST / Static Security Review

**Project:** CareShield HealthTech, TTTN3133 Secure Programming  
**Prepared:** 10 December 2026  
**Review type:** Manual static source review of the two supplied Flaw 1 demonstration files; this is not automated scanner output.  
**Files reviewed:** the separately supplied `vulnerable_server.js` and `secure_server.js` files (reviewed locally; not committed to this repository while their clinical-looking fixture values are being verified).  
**Out of scope:** Complete repository, database/deployment configuration, Member 2–4 backend implementations, runtime behavior, dependency versions, and generated frontend assets. Those sources were not supplied for review. The specific Flaw 1 source files reviewed are also not present in this repository, so collaborators cannot reproduce those source-level findings from this repo alone.

## Executive summary

The vulnerable Flaw 1 sample has no object-level authorization check on patient-record reads and merges arbitrary request-body properties into records. The secure sample adds patient/doctor/admin authorization and limits editable fields, but still uses a hardcoded mock session and in-memory patient fixtures. It is a classroom demonstration, not production authentication or storage.

No automated SAST scanner was available in this workspace when this report was prepared. Do not submit this limited manual review as the required final repository-wide SAST audit. Scan the complete project repository with the course-approved tool, then add its name/version, scan date, commit, exported findings, and verified remediation evidence.

## Findings

### CS-01 — Patient record access lacks object-level authorization

- **Severity:** High
- **Status:** Present in vulnerable sample; mitigation demonstrated in secure sample
- **Location:** supplied `vulnerable_server.js:35–47` (not in repository)
- **Evidence:** The GET route checks only the fixed `mockSession.isAuthenticated` flag, then returns a record selected by `req.params.id`. It does not verify that the user owns the record or is assigned to the patient.
- **Impact:** Changing the patient ID may expose another patient's clinical and identity data (BOLA/IDOR).
- **Recommendation:** Verify the user identity server-side and enforce ownership or role-based assignment authorization on every object access.
- **Remediation note:** supplied `secure_server.js:34–71` (not in repository) demonstrates patient ownership, assigned-doctor checks, and admin handling. Replace `mockSession` with real authentication before deployment.

### CS-02 — Patient update accepts unapproved properties

- **Severity:** High
- **Status:** Present in vulnerable sample; mitigation demonstrated in secure sample
- **Location:** supplied `vulnerable_server.js:51–62` (not in repository)
- **Evidence:** The route merges all submitted properties into the patient object with `{ ...patientsDB[patientId], ...req.body }`.
- **Impact:** A caller may modify fields beyond the intended profile fields, including ownership or other security-sensitive attributes.
- **Recommendation:** Enforce object-level authorization and map only explicitly allowed, validated properties into updates.
- **Remediation note:** supplied `secure_server.js:75–80` (not in repository) only updates `full_name` and `blood_type`; add schema validation and robust invalid-value handling.

### CS-03 — Demo authentication is a fixed, hardcoded session

- **Severity:** High if deployed; demonstration-only in supplied files
- **Status:** Present in both samples
- **Location:** supplied files: vulnerable `28–32`, secure `27–31` (not in repository)
- **Evidence:** `mockSession` is a constant with `isAuthenticated: true` and a fixed user and role. Requests do not establish or verify actual user identity.
- **Impact:** The examples do not provide real authentication; deployment would treat all requests as the same user.
- **Recommendation:** Use a maintained session/authentication mechanism, verify credentials server-side, and derive identity/roles only from validated tokens or sessions. Keep mock authentication isolated to the demo.

### CS-04 — Clinical-looking patient fixtures are embedded in source

- **Severity:** Medium; confirm all values are synthetic before distribution
- **Status:** Present in both samples
- **Location:** supplied files: vulnerable `8–25`, secure `5–24` (not in repository)
- **Evidence:** Names, identity-number-shaped strings, diagnoses, and blood types are hardcoded in source.
- **Impact:** If any value is real or derived from a real person, publishing the repository may expose sensitive health or identity information.
- **Recommendation:** Confirm every fixture is synthetic. Use clearly fictional records and do not place real patient data in source, screenshots, logs, or recordings.

## Member 4 materials included

- `examples/flaw5-vulnerable.js` and `examples/flaw5-secure.js`: hardcoded-secret risk and environment/secret-store configuration pattern.
- `examples/flaw6-vulnerable.js` and `examples/flaw6-secure.js`: missing JWT authorization and wildcard CORS contrasted with token verification and an explicit origin allowlist.
- `README.md`: project contents, local preview, code caveats, and static-site publishing steps.

These are illustrative patterns, not findings from a scan of the actual Flaw 5/6 backend. Compare them with the team's actual implementation before submission.

## Final repository-wide audit checklist

- [ ] Scan the complete repository using the course-required SAST tool; record exact tool/version and scan date.
- [ ] Record the branch/commit scanned and include the tool's exported output.
- [ ] Triage findings with file/line references, severity, and rationale.
- [ ] Re-scan after fixes and document resolved or accepted findings.
- [ ] Confirm no real credentials or patient data appear in source, Git history, screenshots, videos, or artifacts.
- [ ] Have a teammate review the final report and reproduction instructions.

