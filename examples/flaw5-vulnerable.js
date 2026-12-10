// DEMONSTRATION ONLY — never deploy this vulnerable pattern.
// Flaw 5: hardcoded database secret.
module.exports = {
  host: "localhost",
  user: "healthtech_app",
  password: "REPLACE_WITH_DATABASE_PASSWORD",
  database: "clinical_records"
};

