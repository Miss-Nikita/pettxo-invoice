// src/utils/uploadS3.js
require("dotenv").config();
const fs = require("fs");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");
// ==========================================
// UPLOAD FILE TO S3
// ==========================================

async function uploadToS3(filePath, key) {
  try {
    // ==========================================
    // READ FILE
    // ==========================================

    const fileContent = fs.readFileSync(filePath);

    // ==========================================
    // S3 PARAMS
    // ==========================================

    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,

      Key: key,

      Body: fileContent,

      ContentType: "application/pdf",
    };

    // ==========================================
    // UPLOAD
    // ==========================================

    await s3.send(new PutObjectCommand(params));

    console.log("PDF Uploaded To S3");

    // ==========================================
    // RETURN STORAGE KEY
    // ==========================================

    return key;
  } catch (error) {
    console.log("S3 Upload Error:", error.message);

    throw error;
  }
}

// ==========================================
// EXPORT
// ==========================================

module.exports = uploadToS3;
