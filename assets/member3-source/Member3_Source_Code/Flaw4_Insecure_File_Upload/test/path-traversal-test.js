
const path = require("path");

const uploadDir = path.resolve("private/uploads");

function getSafePath(filename) {
  const resolved = path.resolve(uploadDir, filename);

  if (!resolved.startsWith(uploadDir + path.sep)) {
    throw new Error("Invalid file path");
  }

  return resolved;
}

try {
  console.log("Test 1: Normal filename");

  const result = getSafePath("report.pdf");

  console.log("ACCEPTED:", result);
} catch (error) {
  console.log("REJECTED:", error.message);
}

try {
  console.log("\nTest 2: Path traversal");

  const result = getSafePath("../../outside.txt");

  console.log("ACCEPTED:", result);
} catch (error) {
  console.log("BLOCKED:", error.message);
}
