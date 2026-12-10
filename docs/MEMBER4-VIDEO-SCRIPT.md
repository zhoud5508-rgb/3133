# Member 4 — Video Presentation Script

Use one recording for Flaw 5 (Hardcoded Secrets) and one for Flaw 6 (Unauthenticated API / Broken CORS), matching the group allocation. Replace bracketed notes with the actual implementation and observed results. The examples in `../examples/` are illustrative; do not claim they are the production project code unless integrated and reviewed by the group.

## Recording 1 — Flaw 5: Hardcoded Secrets

### Suggested screen sequence

1. Show the vulnerable `config/db.js` (or the actual project configuration file) and identify the credential stored in source.
2. Explain where the file is tracked or how the secret could be exposed through repository access, logs, or a leaked copy. Use a fake/redacted value.
3. Show the secure configuration using environment variables or the team's secret manager.
4. Demonstrate that the application fails safely when the required setting is missing, then starts with a demo-only environment value configured outside source.
5. Explain that any credential previously committed must be rotated; deleting it from the current file alone does not remove it from Git history.

### Suggested narration

> Hello, I’m Member 4. This recording covers Flaw 5, the hardcoded-secrets portion. In the vulnerable configuration, a database credential is stored directly in source code. Anyone who can access a copy of the repository or a leaked source file could recover and reuse that credential. I’m using a redacted, fictional value in this demonstration.
>
> In the secure version, the application reads the database configuration from deployment-provided environment variables or a secret manager. The secret is not written into the source file. The application also checks that required configuration is present before it starts.
>
> If a real credential was ever committed, the team must rotate it and review the repository history. Removing it from the latest version is not enough to make the old credential safe.

## Recording 2 — Flaw 6: Unauthenticated API / Broken CORS

### Suggested screen sequence

1. Show the actual `/api/v1/external/pharmacy` endpoint and explain that it handles a sensitive pharmacy order action.
2. In the authorized local lab, call it without a token and record the vulnerable response. Use fictional order data.
3. Show the permissive `Access-Control-Allow-Origin: *` behavior or the equivalent wildcard CORS configuration.
4. Show the secure route enforcing a signed JWT, expected issuer/audience, and the pharmacy order scope; demonstrate that missing/invalid credentials are rejected.
5. Demonstrate a valid demo token with the required scope succeeds, and an unapproved browser origin is not allowed by the CORS policy.
6. Explain that CORS is a browser control; non-browser clients can call the API, so authentication and authorization must be enforced independently on the server.

### Suggested narration

> This recording covers Flaw 6, the external pharmacy API. The vulnerable endpoint accepts an order request without verifying the caller’s identity and permissions. I’ll first send a request with no token in our local test environment and show the observed response. The API should not perform this sensitive action for an unauthenticated caller.
>
> The vulnerable configuration also allows requests from any browser origin. The secure version uses an explicit list of trusted web origins and requires a signed JWT with the expected issuer, audience, and pharmacy order scope. I’ll repeat the request without a token and show that it is rejected, then use a valid demo token and show the authorized result.
>
> CORS alone does not secure an API. It controls which browser origins may read responses, but server-side authentication and authorization are still required for every request.

## Recording quality and safety checklist

- Keep the browser, code, and response large enough to read; narrate the purpose of each action.
- Show before and after code, then demonstrate the behavior before and after the fix.
- Use only the group's authorized local lab and synthetic patient/order data.
- Never reveal real database credentials, signing keys, JWTs, or personal/health records. Redact terminal history and environment values.
- Record the actual result rather than promising a result that was not observed.
- Add the final video links to the Member 4 Flaw 5 and Flaw 6 cards in `index.html`.

