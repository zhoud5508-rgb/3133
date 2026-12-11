
const express = require("express");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const app = express();

const uploadDir = path.resolve("private/uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const safeName = crypto.randomUUID() + ".pdf";
    cb(null, safeName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
  }
});

function getSafePath(filename) {
  const resolved = path.resolve(uploadDir, filename);

  if (!resolved.startsWith(uploadDir + path.sep)) {
    throw new Error("Invalid file path");
  }

  return resolved;
}


app.post(
  "/api/v1/lab-reports/upload",
  upload.single("report"),
  (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded"
      });
    }

    res.json({
      message: "File uploaded successfully",
      filename: req.file.filename
    });
  }
);


app.use((err, req, res, next) => {
  res.status(400).json({
    error: err.message
  });
});

app.listen(3001, () => {
  console.log("Secure server running on port 3001");
});
