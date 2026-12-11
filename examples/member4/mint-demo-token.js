const jwt = require("jsonwebtoken");

if (!process.env.JWT_SECRET || !process.env.JWT_ISSUER) {
  throw new Error("Set JWT_SECRET and JWT_ISSUER in the local environment first.");
}

const token = jwt.sign(
  { scope: "pharmacy:orders" },
  process.env.JWT_SECRET,
  {
    algorithm: "HS256",
    issuer: process.env.JWT_ISSUER,
    audience: "healthtech-pharmacy-api",
    expiresIn: "5m"
  }
);

process.stdout.write(token);
