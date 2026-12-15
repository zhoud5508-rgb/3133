# CareShield HealthTech Security Project Report

**Course:** TTTN 3133 – Secure Programming  
**Semester:** Semester 1, Session 2026/2027  
**Faculty:** Faculty of Information Science and Technology, Universiti Kebangsaan Malaysia  
**Project:** CareShield HealthTech Security Project  
**Lab instructor:** Ts Dr AYU  
**Group:** The A-team

| Matric number | Member | Contribution |
|---|---|---:|
| A207337 | XIE YIRAN | 25% |
| A214083 | ZHAO XINYU | 25% |
| A214536 | DAI SHUMAN | 25% |
| A214534 | ZHOU QIANRUI | 25% |

## Table of contents

1. [Introduction and analysis](#1-introduction-and-analysis)
2. [System architecture and project resources](#2-system-architecture-and-project-resources)
3. [Threat model and review method](#3-threat-model-and-review-method)
4. [Security flaw analysis](#4-security-flaw-analysis)
   - [Flaw 1: BOLA / IDOR](#41-flaw-1-broken-object-level-authorization-bola--idor)
   - [Flaw 2: SQL injection](#42-flaw-2-sql-injection)
   - [Flaw 3: Stored XSS](#43-flaw-3-stored-cross-site-scripting-xss)
   - [Flaw 4: Unsafe file upload and path traversal](#44-flaw-4-unsafe-file-upload-and-path-traversal)
   - [Flaw 5: Information exposure](#45-flaw-5-information-exposure)
   - [Flaw 6: Unauthenticated API and broken CORS](#46-flaw-6-unauthenticated-api-and-broken-cors)
   - [STRIDE threat matrix](#47-stride-threat-matrix)
5. [AI usage transparency](#5-ai-usage-transparency-academic-integrity)
6. [References](#references)
7. [Appendix](#appendix)

## 1. Introduction and analysis

### 1.1 Background of the scenario

CareShield is a HealthTech case study representing a clinical-records platform used by patients, clinicians, and an external pharmacy integration. The modeled service processes patient profiles, clinical searches, prescription notes, uploaded laboratory reports, application credentials, and pharmacy orders. Unauthorized access or changes could expose personal health information, disrupt care workflows, or undermine record integrity.

The project examines six intentionally vulnerable patterns and compares them with secure demonstration variants. Examples use synthetic records and local services. They are educational prototypes; they do not provide a production identity provider, clinical database, pharmacy integration, or clinical workflow.

## 2. System architecture and project resources

### 2.1 Project website

The integrated e-portfolio and evidence index is available at the [CareShield e-Portfolio](https://zhoud5508-rgb.github.io/3133/). The project source is available in the [GitHub repository](https://github.com/zhoud5508-rgb/3133).

### 2.2 System structure and data-flow diagram

Patient and clinician requests cross the public-client boundary and reach the Node.js/Express API gateway. The API must authenticate each request, authorize the requested object and operation, validate input, and then call the appropriate clinical or file service. The database and private report store form a separate sensitive-data boundary. The external pharmacy client uses a dedicated endpoint and requires its own authentication and permission checks.

**Figure 1 description:** The system flow is public client → API gateway → authorization middleware → records database and private laboratory-report vault. The design separates the public-client perimeter from the sensitive data stores.

The central design rule is complete mediation: the server checks identity, role, and object-level permission on every protected operation. A browser-origin policy, a hidden user-interface control, or a client-supplied patient identifier cannot replace a server-side authorization decision.

## 3. Threat model and review method

Each case follows the same review pattern: vulnerable behavior, exploit path, likely impact, secure control, and demonstration evidence. Attack steps use the local synthetic environment; they do not target real services or patient data.

## 4. Security flaw analysis

### 4.1 Flaw 1: Broken Object-Level Authorization (BOLA / IDOR)

**Vulnerability.** The vulnerable patient API checks that a mock session is authenticated and that the requested record exists, but it does not verify that the patient owns the record or that the clinician is assigned to it. A user can change the identifier in a request to select another patient record. This is a broken object-level authorization condition: the identifier is used without checking permission for that object [1].

**Exploit path.** An authenticated synthetic patient requests a profile endpoint with a different patient identifier. The API retrieves that record and returns it because the vulnerable handler stops at the existence check. The vulnerable update handler also merges request-body fields into the record, potentially changing server-controlled fields.

`Client request → route using patient ID → missing ownership/assignment check → other patient record returned or modified`

**Impact.** The weakness can expose or alter demographic and clinical fields, including identifiers, diagnoses, and blood type. In a real clinical service, this could violate confidentiality and compromise record integrity. The included records are synthetic.

**Remediation.** Authenticate the caller and derive identity from a verified server-side session or token. For each record, check ownership for patient roles, assignment for clinician roles, and explicit permission for administrators. Deny by default, return 403 for an authenticated but unauthorized request, and use an update-field allowlist instead of merging arbitrary request JSON. The mock session must remain isolated to demo code.

**Verification evidence.** The secure example rejects a request for another patient record and allows only an owner, assigned clinician, or explicitly authorized administrator. Vulnerable and secure examples are `assets/vulnerable_server.js` and `assets/secure_server.js`. The system DFD is described in Figure 1; the Member 1 recording is linked in Appendix B.

### 4.2 Flaw 2: SQL injection

**Vulnerability.** The clinical search route inserts the user-controlled `q` parameter directly into a SQL string. SQL metacharacters may then be interpreted as query syntax rather than as a search value. Parameter binding is the primary defense against this pattern [2].

**Exploit path.** A client supplies crafted search text. The vulnerable route concatenates it into the `WHERE` clause, logs and returns the constructed query, and passes it to the database driver. The resulting query may behave differently from the intended search.

**Figure 2 description:** The attack flow shows crafted search input entering a vulnerable SQL query. The remediation flow separates input from query syntax using parameterized statements and input allowlisting.

**Impact.** Depending on query privileges and database behavior, injection can disclose or modify clinical rows, bypass intended filters, or disrupt service. Returning raw SQL and database errors also reveals implementation details.

**Remediation.** Use parameterized queries so SQL structure and values remain separate. The secure example passes the search pattern as a bound value. Validate length and character set as secondary controls, avoid returning query text or database errors, and grant the database account only required privileges [2]. Input validation does not replace parameterization.

**Verification evidence.** The secure handler rejects malformed input and binds the search pattern; crafted input cannot change statement structure. Compare `assets/member2-vulnerable-server.js` and `assets/member2-secure-server.js` with Figure 2. The Member 2 Flaw 2 recording is in Appendix B.

### 4.3 Flaw 3: Stored Cross-Site Scripting (XSS)

**Vulnerability.** Prescription notes are stored, but a vulnerable browser view renders the stored value as HTML. When the browser interprets untrusted note text as markup or script, it can execute in the application origin when another user opens the note. Stored XSS persists between initial submission and later viewing [3].

**Exploit path.** A contributor stores a note containing active markup. The application saves it; a clinician or patient later opens the prescription page; an unsafe rendering sink interprets the stored value as browser content. Depending on context, a script may alter the page, act through the victim session, or attempt to access same-origin data.

**Figure 3 description:** The attack flow shows a stored note rendered as executable markup when a victim views it. The secure flow renders the note as text and applies validation and browser-side defense-in-depth controls.

**Impact.** Script execution in a trusted application origin can mislead users, modify displayed information, or perform actions available to the victim. HttpOnly cookies can make session cookies unreadable to JavaScript, but do not prevent XSS itself or all same-origin actions.

**Remediation.** Render note content as text by default; use context-aware output encoding or a maintained sanitizer only if limited HTML is required. Validate input for business rules, use a restrictive Content Security Policy as defense in depth, and set cookies with HttpOnly, Secure in production, and an appropriate SameSite policy. Avoid unsafe sinks such as `innerHTML` for untrusted values [3].

**Verification evidence.** In the secure example, content remains inert text and the browser does not execute injected script. See `assets/member2-vulnerable-server.js`, `assets/member2-secure-server.js`, and Figure 3. The Member 2 Flaw 3 recording is in Appendix B.

### 4.4 Flaw 4: Unsafe file upload and path traversal

**Vulnerability.** The vulnerable upload route stores files under a public uploads directory and preserves the client-supplied original filename. It has no explicit size limit, type allowlist, generated name, or resolved-path boundary check. An unsafe file or crafted path can therefore be stored in a form or location the application did not intend.

**Exploit path.** A client submits a file with a chosen name and content. The vulnerable server writes it to a web-accessible location using that name. Later code that derives a path from user-controlled names may be exposed to traversal attempts. Public placement also makes uploaded content easier to retrieve directly.

**Figure 4 description:** The vulnerable flow trusts uploaded type and filename and uses public storage. The secure flow validates type and size, creates a server-generated name, stores files privately, and checks the resolved path.

**Impact.** Risks include unauthorized file access, writing outside intended storage, hosting unsafe content, and resource exhaustion through large uploads. File uploads are untrusted input; filename or client MIME checks alone are insufficient [4].

**Remediation.** Require authorization; allow only business-required types; verify content signatures where applicable; enforce a 5 MB limit; generate a random server-side name; store files outside the web root; and ensure resolved paths remain inside the private upload directory. The supplied example applies a PDF MIME allowlist and UUID-based names. Production systems should add content inspection and authorized download checks [4].

**Verification evidence.** The secure route rejects files outside its type and size policy, stores accepted files privately under a generated name, and checks resolved paths. Source is in `assets/member3-source-code.zip`; Figure 4 compares flows. The Member 3 Flaw 4 recording is in Appendix B.

### 4.5 Flaw 5: Information exposure

Flaw 5 has two project components: Member 3 covers stack-trace leakage, while Member 4 covers hardcoded secrets. Both expose information that should remain server-side, but require different controls.

#### 5A. Stack-trace leakage

The vulnerable error handler returns the exception stack to the client. A stack trace can disclose internal paths, libraries, query context, or service names and help attackers map the application. Return a safe client response while keeping diagnostic detail in controlled server logs [5].

`Request with invalid synthetic patient ID → simulated exception → vulnerable handler returns stack → implementation details disclosed`

**Remediation and evidence.** Use centralized error handling. Return a generic response and request identifier to the client; record diagnostic details in protected logs with secrets and patient data redacted. The secure example logs internally and returns a generic HTTP 500 response. See Figure 5 and `assets/member3-source-code.zip`; Member 3’s Flaw 5 video is in Appendix B.

**Figure 5 description:** The vulnerable handler sends a stack trace to the client. Centralized error handling keeps diagnostic details in protected logs and returns a generic response.

#### 5B. Hardcoded secrets

The vulnerable database configuration embeds a username, password-like value, host, and database name in source. Anyone with access to the source, archive, repository history, build output, or logs may recover those values. Demonstration values are fictional and must never be reused.

`Source or archive → exposed configuration value → unauthorized reuse attempt`

**Remediation and evidence.** Read required connection settings from runtime configuration or a secret manager, restrict access, avoid logging values, and rotate credentials if a real secret has been exposed. Secret management should include least privilege, auditing, revocation, and rotation [6]. The secure demo checks `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` without embedding values in source. Compare `examples/member4/flaw5-db-config-vulnerable.js` and `examples/member4/flaw5-db-config-secure.js`. Member 4’s Flaw 5 video is in Appendix B.

### 4.6 Flaw 6: Unauthenticated API and broken CORS

**Vulnerability.** The vulnerable pharmacy route accepts a POST and forwards its body to order processing without checking a signed access token, issuer, audience, or scope. It also sets `Access-Control-Allow-Origin` to a wildcard. A non-browser client can call an API regardless of CORS; wildcard CORS affects browser cross-origin access and is not authentication [7].

**Exploit path.** A client sends an order without a token. The vulnerable route processes the body. In the secure version, the request requires a valid Bearer JWT; the server verifies the allowed algorithm, issuer, and audience, then requires `pharmacy:orders` and validates patient, medication, and quantity fields. Browser origins are checked independently against an allowlist.

| Request condition | Demonstration result |
|---|---:|
| No token | 401 |
| Invalid token | 401 |
| Missing scope | 403 |
| Valid scoped demo token and valid body | 201 |

**Impact.** Without server-side authentication and authorization, unauthorized callers may attempt to submit or change orders. Wildcard CORS can let arbitrary websites read responses in a browser when other conditions allow; it does not itself grant a token or bypass server checks [7].

**Remediation.** Verify JWT signatures and claims with an explicitly allowed algorithm, expected issuer and audience, expiry policy, and required scope. Validate request fields and add rate limits and audit logging. Restrict CORS to known browser origins, methods, and headers. Authentication and authorization must remain mandatory for every caller, including command-line clients and server-to-server integrations [7, 8].

**Verification evidence.** The local demonstrations show an unauthenticated request returning `401 Authentication required` and a valid demonstration token with a valid order returning `201 Created`. An untrusted browser origin receives no allow-origin permission; this is a browser-policy result, not evidence that CORS blocked a command-line request. Source is `examples/member4/flaw6-secure-server.js` and `examples/member4/flaw6-vulnerable-server.js`. Member 4’s Flaw 6 recording is in Appendix B.

### 4.7 STRIDE threat matrix

The STRIDE review maps six threat categories to controls across the architecture: Spoofing is addressed by verified sessions and tokens; Tampering by object-level authorization, field allowlists, and parameterized SQL; Repudiation by server-side audit logging; Information Disclosure by access checks, safe errors, and secret management; Denial of Service by upload limits and request controls; and Elevation of Privilege by role checks, private file storage, and least privilege.

**Table 1. STRIDE Threat Matrix for CareShield HealthTech**

| Threat category | Affected component / flaw | Threat description | Mitigation control |
|---|---|---|---|
| Spoofing (S) | Auth & Session Management (Flaw 1, Flaw 3) | Attackers hijack session cookies via Stored XSS or impersonate another patient by manipulating `patient_id` parameters. | Enforce HttpOnly/Secure session cookies, JWT verification, and strict server-side session ownership checks. |
| Tampering (T) | `/api/v1/patients/{id}/profile` and `/clinical/search` (Flaw 1, Flaw 2) | Unauthorized modification of another patient's PII/medical profile via IDOR, or alteration of SQL queries via Dynamic SQLi. | Implement Complete Mediation with RBAC checks, field whitelisting, and parameterized SQL queries. |
| Repudiation (R) | API Gateway & EHR Updates (Flaw 1, Flaw 6) | Malicious users or external pharmacy scripts modify records or place orders without traceable audit logs. | Implement immutable server-side audit logging recording `user_id`, timestamp, source IP, and accessed resource IDs. |
| Information Disclosure (I) | PostgreSQL DB & Exception Handler (Flaw 1, Flaw 2, Flaw 5) | Exposure of sensitive EHR/PII via IDOR, full database dumps via SQLi, and schema/credential leaks via raw stack traces and hardcoded secrets. | Enforce object-level authorization, generic error messages, environment variables/secret managers, and data encryption at rest. |
| Denial of Service (D) | `/api/v1/lab-reports/upload` and DB Layer (Flaw 4, Flaw 2) | Attackers upload oversized/malicious files to exhaust storage or execute heavy unparameterized SQL queries to lock DB tables. | Enforce strict file size limits, MIME/extension whitelisting, isolated storage outside web root, and query rate limiting. |
| Elevation of Privilege (E) | API Endpoints & Web Root (Flaw 1, Flaw 4, Flaw 6) | Horizontal privilege escalation across patient accounts (BOLA), Remote Code Execution (RCE) via web shell upload, and unauthorized cross-origin API abuse. | Apply Complete Mediation across all routes, disable script execution in upload directories, and restrict CORS origins. |

## 5. AI usage transparency (academic integrity)

ChatGPT was used to assist with structuring and editing report wording and explaining security concepts and code behavior. The project examples, diagrams, local demonstrations, and static-analysis output are team project artifacts. AI-generated descriptions were treated as drafting assistance; the team remains responsible for checking the report against source files and demonstration evidence. No real patient data or production credentials were used in the demonstrations.

## References

1. OWASP Foundation, [“API1:2023 Broken Object Level Authorization,” OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/), 2023.
2. OWASP Foundation, [“SQL Injection Prevention Cheat Sheet,” OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).
3. OWASP Foundation, [“Cross Site Scripting Prevention Cheat Sheet,” OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
4. OWASP Foundation, [“File Upload Cheat Sheet,” OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
5. OWASP Foundation, [“Error Handling Cheat Sheet,” OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html).
6. OWASP Foundation, [“Secrets Management Cheat Sheet,” OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html).
7. MDN Web Docs, [“CORS,” Mozilla](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).
8. Jones, M., Bradley, J., & Sakimura, N. (2015). [JSON Web Token (JWT), RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html). Internet Engineering Task Force.
9. The A-team, [“CareShield HealthTech Security Project,” project repository and implementation evidence](https://github.com/zhoud5508-rgb/3133).

Online sources accessed 11 December 2026. Project-source paths are relative to the repository root unless a public URL is provided.

## Appendix

### Appendix A. Member roles and task division

- **Member 1 — XIE YIRAN (A207337):** Flaw 1 analysis and secure example; introduction; system architecture and data-flow diagram; trust boundaries; STRIDE threat matrix.
- **Member 2 — ZHAO XINYU (A214083):** Flaw 2 SQL injection and Flaw 3 stored XSS; vulnerable and secure examples; attack-flow diagrams and demonstrations.
- **Member 3 — DAI SHUMAN (A214536):** Flaw 4 upload and path-traversal controls; Flaw 5 stack-trace leakage; source package, diagrams, and demonstrations.
- **Member 4 — ZHOU QIANRUI (A214534):** Flaw 5 hardcoded secrets; Flaw 6 JWT authentication and CORS; integrated e-portfolio, repository materials, and SAST report.

The cover records the four-member 25% contribution allocation shown in the supplied template.

### Appendix B. Website and demonstration videos

The first video is hosted as a repository asset and uses a public website URL rather than a path on a team member's computer. The other URLs below are the demonstration links listed by the project website.

- [CareShield e-Portfolio](https://zhoud5508-rgb.github.io/3133/)
- [Member 1 — Flaw 1 BOLA / IDOR (public MP4)](https://zhoud5508-rgb.github.io/3133/assets/member1-flaw1-demo.mp4)
- [Member 2 — Flaw 2 SQL Injection](https://youtu.be/_b7-0g7otRU)
- [Member 2 — Flaw 3 Stored XSS](https://youtu.be/GNE7k7ocWvk)
- [Member 3 — Flaw 4 File Upload and Path Traversal](https://youtu.be/-0npadEdRxw)
- [Member 3 — Flaw 5 Stack Trace Leakage](https://youtu.be/t3on2ZQN8FU)
- [Member 4 — Flaw 5 Hardcoded Secrets](https://youtu.be/VH14lFKYYOU)
- [Member 4 — Flaw 6 API Authentication and CORS](https://youtu.be/F3ujQ2yyBTE)

The Member 1 MP4 exists in the public repository at `assets/member1-flaw1-demo.mp4`. The seven video URLs correspond to the member and flaw labels in `index.html`. YouTube playback depends on each video's visibility and sharing settings.

### Appendix C. Project files, evidence, and scope

Vulnerable and secure source examples are organized under `assets/` and `examples/`. The repository README identifies the project materials and local demonstration scope.

Architecture and flaw diagrams are described in this report and included in `assets/`; no images are embedded in this Markdown version. The integrated e-portfolio presents the project summary, team, flow diagrams, videos, and supporting resources.

The lightweight static-analysis report scans 18 JavaScript files and reports six pattern matches, all manually triaged as intentionally vulnerable teaching examples. It does not scan dependencies, Git history, runtime behavior, generated bundles, or production deployment; it is not a full security audit.

The demonstrations use synthetic data and localhost services. The Member 4 pharmacy endpoint returns a synthetic response and does not connect to an external pharmacy or clinical database.

### Appendix D. Project completion sequence

The project evidence follows this sequence: define the HealthTech system and trust boundaries; map six flaws to attack paths; implement vulnerable and secure local examples; demonstrate behavior with synthetic data; produce diagrams and report evidence; perform the lightweight source scan and manual triage; and integrate the materials into the group e-portfolio. The supplied template did not include dated milestones, so this sequence does not assign unsupported dates.

