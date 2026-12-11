# CareShield HealthTech Security Project Report

TTTN3133 Secure Programming, Semester I 2026/2027

**Group:** The A-team

| Member | Student ID |
|---|---|
| XIE YIRAN | A207337 |
| ZHAO XINYU | A214083 |
| DAI SHUMAN | A214536 |
| ZHOU QIANRUI | A214534 |

## System overview

CareShield is a HealthTech case study involving patient and clinician access to clinical records, prescription notes, uploaded reports, and pharmacy services. The project reviews six security flaws across access control, injection, browser-side execution, file handling, information exposure, and API protection.

The demonstrations use local services and synthetic data. They illustrate security controls and are not a production clinical platform.

## Flaw 1: Broken object-level authorization

**Risk.** A request that selects a record by patient identifier without checking the caller's relationship to that patient may expose or modify another person's record.

**Control.** Verify the caller's identity on the server and enforce ownership, clinician assignment, or an authorized administrative role for every record operation. Restrict update fields to an explicit allowlist.

**Evidence.** `assets/vulnerable_server.js` and `assets/secure_server.js` provide vulnerable and mitigated examples. The secure example uses a fixed mock session for classroom demonstration and must be integrated with real authentication before deployment.

## Flaw 2: SQL injection

**Risk.** Building a database statement by concatenating user input can allow input to change the query's structure.

**Control.** Use parameterized queries and validate values against the expected format. Apply least-privileged database credentials.

**Evidence.** Member 2 source files are available as `assets/member2-vulnerable-server.js` and `assets/member2-secure-server.js`; the attack flow is `assets/member2-sqli-flow.png`.

## Flaw 3: Stored cross-site scripting

**Risk.** Untrusted prescription notes rendered as HTML may execute script in another user's browser and act within the application's origin.

**Control.** Render untrusted content as text, validate input for business needs, apply a restrictive Content Security Policy, and protect session cookies with HttpOnly, Secure, and appropriate SameSite settings.

**Evidence.** Member 2 source files and `assets/member2-xss-flow.png` show the vulnerable and secure patterns.

## Flaw 4: Unsafe file upload and path traversal

**Risk.** Trusting client-supplied file types or filenames can allow unwanted content or writes outside the intended storage area.

**Control.** Enforce an allowlist of file types, limit file size, generate server-side random names, store uploads outside public paths, and validate the resolved destination path.

**Evidence.** `assets/member3-source-code.zip` and `assets/member3-flaw4-upload-flow.png` contain the demonstration materials.

## Flaw 5: Information exposure

**Risk.** Detailed error responses can disclose stack traces and local paths. Credentials embedded in source can be copied from a source archive or repository and reused.

**Control.** Log detailed errors on the server and return generic client responses. Load secrets from a deployment secret store or environment configuration; rotate any real credential that has been exposed.

**Evidence.** Member 3 covers stack trace leakage in `assets/member3-security-report.docx` and `assets/member3-flaw5-stack-trace-flow.png`. Member 4 covers hardcoded secrets in `assets/member4-demo-code.zip` and the Flaw 5 recording.

## Flaw 6: Weak pharmacy API access control and CORS

**Risk.** An endpoint that accepts orders without checking identity and permission can be called by unauthorized clients. A wildcard CORS policy also grants browser access to any origin.

**Control.** Verify a signed token, validate issuer and audience, require the pharmacy order scope, validate request fields, and allow only trusted browser origins. CORS does not replace server-side authentication or authorization.

**Evidence.** `assets/member4-demo-code.zip` demonstrates unauthenticated and token-protected local endpoints. The Flaw 6 recording shows the unauthenticated rejection, authorized success, and CORS behavior.

## Team demonstrations

- Member 1, Flaw 1: local video included in `assets/member1-flaw1-demo.mp4`.
- Member 2, Flaw 2: `https://youtu.be/_b7-0g7otRU`.
- Member 2, Flaw 3: `https://youtu.be/GNE7k7ocWvk`.
- Member 3, Flaw 4: `https://youtu.be/-0npadEdRxw`.
- Member 3, Flaw 5: `https://youtu.be/t3on2ZQN8FU`.
- Member 4, Flaw 5: `https://youtu.be/VH14lFKYYOU`.
- Member 4, Flaw 6: `https://youtu.be/F3ujQ2yyBTE`.

## Review limitations

The included `SAST-REPORT.md` records a quick, line-pattern scan of the delivered JavaScript source files and its manual triage. It reports the scanner, scope, machine-readable matches and limitations. This is not AST or data-flow analysis, dependency scanning, or a full production security audit.

The Member 4 API returns a synthetic response and does not connect to a real pharmacy or clinical database. The mock authentication in the Flaw 1 examples is also demonstration-only.
