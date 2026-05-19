// ==========================================
// IMPORTS
// ==========================================

const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

// ==========================================
// S3 CLIENT
// ==========================================

const s3 = new S3Client({
  region: process.env.AWS_REGION,

  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,

    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// ==========================================
// GENERATE SIGNED URL
// ==========================================

async function generateSignedUrl(storagePath) {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,

    Key: storagePath,
  });

  // 24 HOURS = 86400 sec

  const signedUrl = await getSignedUrl(s3, command, {
    expiresIn: 86400,
  });

  return signedUrl;
}

// ==========================================
// EXPORT
// ==========================================

module.exports = generateSignedUrl;
