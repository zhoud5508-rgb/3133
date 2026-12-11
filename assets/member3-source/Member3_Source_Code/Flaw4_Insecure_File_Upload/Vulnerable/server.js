
const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();

const storage = multer.diskStorage({
  destination: "public/uploads/",

  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

app.post(
  "/api/v1/lab-reports/upload",
  upload.single("report"),
  (req, res) => {
    res.json({
      message: "File uploaded successfully",
      filename: req.file.filename
    });
  }
);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
