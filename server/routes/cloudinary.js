import express from "express";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

/**
 * Generate secure Cloudinary upload signature for client
 */
router.post("/signature", (req, res) => {
  const { folder = "community" } = req.body;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(200).json({
      configured: false,
      message: "Cloudinary credentials not set in backend .env. Frontend fallback will be used."
    });
  }

  const timestamp = Math.round(new Date().getTime() / 1000);
  const targetFolder = `zyren_store/${folder}`;
  const paramsToSign = `folder=${targetFolder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

  return res.json({
    configured: true,
    signature,
    timestamp,
    apiKey,
    cloudName: cloudName.trim(),
    folder: targetFolder
  });
});

/**
 * Direct backend upload to Cloudinary (using server secret)
 */
router.post("/upload", async (req, res) => {
  try {
    const { file, folder = "community" } = req.body;
    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || "").trim();
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!file) {
      return res.status(400).json({ success: false, error: "No image file or data provided" });
    }

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(500).json({
        success: false,
        error: "Cloudinary credentials not fully configured on server."
      });
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const targetFolder = `zyren_store/${folder}`;
    const paramsToSign = `folder=${targetFolder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const formData = new URLSearchParams();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp.toString());
    formData.append("signature", signature);
    formData.append("folder", targetFolder);

    const clRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await clRes.json();

    if (!clRes.ok) {
      console.error("Cloudinary API upload error:", data);
      return res.status(clRes.status).json({
        success: false,
        error: data.error?.message || "Cloudinary upload failed"
      });
    }

    return res.json({
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      format: data.format,
      width: data.width,
      height: data.height,
    });
  } catch (err) {
    console.error("Cloudinary upload server exception:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Internal server error during upload"
    });
  }
});

export default router;

