# Member 4 Demo Code and Video Script

**TTTN3133 Secure Programming · HealthTech Global**  
Scope: Flaw 5 (hardcoded secrets) and Flaw 6 (unauthenticated pharmacy API / overly broad CORS).

The examples below are for an isolated localhost demonstration and use fictional values. They are teaching examples, not a production-ready clinical system. Do not paste real passwords, signing keys, tokens, or patient details into source code or a recording.

## Recording plan

Record two short videos, about 2–3 minutes each. For each flaw, show the vulnerable code, explain the observed risk, switch to the secure implementation, then show the changed behavior. Capture only your local lab. Use the actual result you observe in your recording.

---

## Video 1 — Flaw 5: Hardcoded Secrets

### Vulnerable example: `db-config-vulnerable.js`

```js
// Demonstration only. Never use a credential stored in source code.
module.exports = {
  host: "127.0.0.1",
  user: "demo_app",
  password: "DEMO_ONLY_NOT_A_REAL_PASSWORD",
  database: "demo_clinical_records"
};
```

### Secure example: `db-config-secure.js`

```js
const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const missing = required.filter((name) => !process.env[name]);

if (missing.length) {
  throw new Error(`Missing required configuration: ${missing.join(", ")}`);
}

module.exports = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: true }
};
```

### What to show on screen

1. Open the vulnerable config and point to the password field. Keep the value fictional.
2. Explain that source files may be copied, shared, or committed to version control, so embedded credentials can escape their intended environment.
3. Open the secure config and show that it reads values from the deployment environment and refuses to start if required settings are absent.
4. Optionally demonstrate missing configuration by running `node -e "require('./db-config-secure')"` in a clean terminal. Show the missing-setting error without entering or printing a password.
5. Explain that credentials already committed must be rotated; deleting them from the latest file does not erase Git history.

### English narration

> Hello, I’m Member 4. This video presents the hardcoded-secrets part of Flaw 5. In the vulnerable example, a database password is written directly in a configuration file. Anyone who obtains a copy of the source or repository may be able to recover and reuse that credential. The value shown here is fictional and is included only to demonstrate the coding mistake.
>
> In the secure version, the application reads its database settings from environment variables provided by the deployment environment or a secret manager. The application checks that the required settings exist before it starts. The password is not stored in the source file, and it should never be printed to the screen or application logs.
>
> If a real credential has already been committed, removing it from the current file is not enough. The team must revoke or rotate it and review where the old value may have been exposed.

### 中文提示

先指出源码中的密码字段，再切换到环境变量版本。演示缺少配置时只显示启动错误，绝不输入或展示真实密码。说明已提交过的凭据需要轮换，单纯删除文件内容不能清除 Git 历史记录。

---

## Video 2 — Flaw 6: Unauthenticated API and Broken CORS

### Vulnerable example: `flaw6-vulnerable-server.js`

```js
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "32kb" }));

// Deliberately vulnerable localhost demonstration: no identity or scope check.
app.post("/api/v1/external/pharmacy", (req, res) => {
  const { patientId, medicationId, quantity } = req.body;
  return res.status(201).json({
    status: "accepted",
    demoOrder: { patientId, medicationId, quantity }
  });
});

app.listen(3006, "127.0.0.1", () => {
  console.log("Vulnerable demo listening at http://127.0.0.1:3006");
});
```

### Secure example: `flaw6-secure-server.js`

```js
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json({ limit: "32kb" }));

const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || "")
    .split(",").map((value) => value.trim()).filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    // Non-browser tools may omit Origin. CORS is not authentication.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Authorization", "Content-Type"],
  credentials: false,
  maxAge: 600
}));

function requirePharmacyToken(req, res, next) {
  const match = /^Bearer\s+(.+)$/i.exec(req.get("authorization") || "");
  if (!match) return res.status(401).json({ error: "Authentication required" });

  try {
    req.auth = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
      audience: "healthtech-pharmacy-api"
    });
  } catch {
    return res.status(401).json({ error: "Invalid access token" });
  }

  const scopes = String(req.auth.scope || "").split(/\s+/);
  if (!scopes.includes("pharmacy:orders")) {
    return res.status(403).json({ error: "Insufficient permissions" });
  }
  return next();
}

app.post("/api/v1/external/pharmacy", requirePharmacyToken, (req, res) => {
  const { patientId, medicationId, quantity } = req.body;
  if (typeof patientId !== "string" || patientId.length > 40 ||
      typeof medicationId !== "string" || medicationId.length > 40 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    return res.status(400).json({ error: "Invalid order data" });
  }

  // Replace this synthetic response with the application's authorized service.
  return res.status(201).json({
    status: "accepted",
    demoOrder: { patientId, medicationId, quantity }
  });
});

app.listen(3007, "127.0.0.1", () => {
  console.log("Secure demo listening at http://127.0.0.1:3007");
});
```

### Local demonstration setup

Install the demo dependencies in a temporary project folder:

```sh
npm init -y
npm install express cors jsonwebtoken
```

Start the vulnerable server in one PowerShell window and send the synthetic request from another window. It accepts the request without a token:

```sh
node flaw6-vulnerable-server.js
curl -i -X POST http://127.0.0.1:3006/api/v1/external/pharmacy \
  -H 'Content-Type: application/json' \
  -H 'Origin: https://untrusted.example' \
  -d '{"patientId":"DEMO-001","medicationId":"MED-DEMO","quantity":1}'
```

The secure demo requires a token and a configured origin. In PowerShell, prepare a disposable local key and token before starting the screen recording. The token is captured into an environment variable and is not printed. Do not show these setup commands, the key, or token during recording:

```powershell
$env:JWT_SECRET = [Convert]::ToBase64String([byte[]](1..48 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
$env:JWT_ISSUER = "demo-issuer"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:8080"
$env:DEMO_TOKEN = node .\mint-demo-token.js
$secureServer = Start-Job -ScriptBlock { Set-Location $using:PWD; node .\flaw6-secure-server.js }
Start-Sleep -Seconds 1
```

Run this setup in one PowerShell window from the `examples/member4` folder. It starts the server as a background job, so requests can be sent from that same window while the demo token stays in an environment variable. Do not echo the token. The issuer is `demo-issuer`, audience is `healthtech-pharmacy-api`, and scope is `pharmacy:orders`.

Example requests (run after each server is started):

```powershell
# Vulnerable endpoint: accepted without a token.
curl.exe -i -X POST http://127.0.0.1:3006/api/v1/external/pharmacy `
  -H "Content-Type: application/json" -H "Origin: https://untrusted.example" `
  -d '{"patientId":"DEMO-001","medicationId":"MED-DEMO","quantity":1}'

# Secure endpoint: missing token is rejected with HTTP 401.
curl.exe -i -X POST http://127.0.0.1:3007/api/v1/external/pharmacy `
  -H "Content-Type: application/json" -H "Origin: http://localhost:8080" `
  -d '{"patientId":"DEMO-001","medicationId":"MED-DEMO","quantity":1}'

# Secure endpoint: authorized synthetic request (token stays in the environment).
curl.exe -i -X POST http://127.0.0.1:3007/api/v1/external/pharmacy `
  -H "Content-Type: application/json" -H "Origin: http://localhost:8080" `
  -H "Authorization: Bearer $env:DEMO_TOKEN" `
  -d '{"patientId":"DEMO-001","medicationId":"MED-DEMO","quantity":1}'

# Browser preflight from an unapproved origin: no Access-Control-Allow-Origin grant.
curl.exe -i -X OPTIONS http://127.0.0.1:3007/api/v1/external/pharmacy `
  -H "Origin: https://untrusted.example" `
  -H "Access-Control-Request-Method: POST" `
  -H "Access-Control-Request-Headers: authorization,content-type"
```

Then show a no-token request returning HTTP 401, and an authorized request returning HTTP 201. Use `Origin: https://untrusted.example` to show that the response does not grant that origin browser access; use the configured origin to show the allowed CORS header. A valid token can still authorize a non-browser request from an unapproved origin; CORS only prevents a browser from exposing the response to that origin. This demonstrates why CORS cannot replace authentication and authorization. For the authorized request, `curl.exe` reads the token from `$env:DEMO_TOKEN`, so it is not pasted into the command. Stop the background server and clear demo values when finished:

```powershell
Stop-Job $secureServer
Remove-Job $secureServer
Remove-Item Env:JWT_SECRET, Env:JWT_ISSUER, Env:CORS_ALLOWED_ORIGINS, Env:DEMO_TOKEN
```

### English narration

> This video covers Flaw 6, the external pharmacy API. The vulnerable endpoint accepts an order request without checking who sent it or whether that caller is allowed to place pharmacy orders. I’ll send a request from our local lab using fictional identifiers and no token. The server accepts it, which demonstrates the missing authentication and authorization checks.
>
> The vulnerable configuration also uses a wildcard CORS origin. In the secure version, the API checks a signed, short-lived JWT and requires the pharmacy-orders scope. It also validates the request fields and allows browser access only from the configured origin. I’ll repeat the request without a token and show the 401 response, then use a valid local demo token and show the authorized response.
>
> CORS is not authentication. It controls which browser origins can read a response, but command-line tools and other servers can still send requests. The server must verify identity and permissions for every sensitive operation.

### 中文提示

先用虚构订单在本机调用漏洞接口，展示无 Token 仍返回成功。再展示安全版本：无 Token 返回 401；Token 有效且包含 `pharmacy:orders` scope 时才允许请求。分别比较允许和不允许的浏览器 Origin，并强调 CORS 不能代替服务端认证授权。

## Recording checklist

- Show vulnerable and secure code, then demonstrate both observed outcomes.
- Use only localhost and fictional data; do not expose live patient records.
- Keep passwords, signing keys, and JWT values out of the screen recording and Git history.
- State the observed HTTP status and response accurately; do not claim a behavior you did not test.
- Explain that the secure snippets need review and integration with the group's real authorization and pharmacy service before production use.

