// Cloudinary client upload & optimization service

const CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "ls56wlxg").trim();
const UPLOAD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "mlbb_haven_unsigned").trim();
const CONFIGURED_API_URL = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "/api");

async function fetchBackendApi(endpointPath, options = {}) {
  const candidates = [
    CONFIGURED_API_URL ? `${CONFIGURED_API_URL}${endpointPath}` : null,
    `/api${endpointPath}`,
    `${endpointPath}`,
    !import.meta.env.PROD ? `http://localhost:5001/api${endpointPath}` : null,
    !import.meta.env.PROD ? `http://localhost:5000/api${endpointPath}` : null,
  ].filter((url, index, self) => url && self.indexOf(url) === index);

  let lastError = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url, options);
      return res;
    } catch (err) {
      lastError = err;
      continue;
    }
  }
  throw lastError || new Error("Failed to connect to backend server");
}

/**
 * Check if Cloudinary is configured
 */
export function isCloudinaryConfigured() {
  return Boolean(CLOUD_NAME && CLOUD_NAME !== "mlbb-haven");
}

/**
 * Client-side canvas image compressor
 * Automatically resizes large mobile/camera photos to max 1600px and 85% JPEG quality.
 * Prevents mobile uploads from timing out or hitting network bottlenecks.
 */
export async function compressImage(file, { maxWidth = 1600, maxHeight = 1600, quality = 0.85 } = {}) {
  if (typeof window === "undefined") return file;

  // If already a DataURL string
  if (typeof file === "string") {
    if (!file.startsWith("data:image/")) return file;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width <= maxWidth && height <= maxHeight && file.length < 500 * 1024) {
          return resolve(file);
        }
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(file);
      img.src = file;
    });
  }

  // If not a Blob/File or not an image
  if (!(file instanceof Blob) || !file.type?.startsWith("image/")) {
    return file;
  }

  // Preserve vector and animated formats
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  // Small files under 350KB don't need compression
  if (file.size && file.size < 350 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const fileName = file.name ? file.name.replace(/\.[^.]+$/, ".jpg") : "upload.jpg";
              resolve(new File([blob], fileName, { type: "image/jpeg" }));
            } else {
              resolve(file);
            }
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

/**
 * Upload an image file or DataURL to Cloudinary with multi-tier fallback:
 * 1. Direct unsigned upload with preset "mlbb_haven_unsigned" (Works anywhere, mobile & desktop)
 * 2. Signed direct upload via backend signature
 * 3. Server-side proxy upload via /api/cloudinary/upload
 */
export async function uploadImageToCloudinary(file, folder = "accounts") {
  if (!file) throw new Error("No file or image data provided");

  const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
  let processedFile = file;

  // Compress if in browser
  try {
    processedFile = await compressImage(file);
  } catch (compErr) {
    console.warn("Client compression notice, using original:", compErr.message);
  }

  let uploadErrors = [];

  // Strategy 1: Direct unsigned upload with preset
  if (CLOUD_NAME && UPLOAD_PRESET) {
    try {
      const formData = new FormData();
      formData.append("file", processedFile);
      formData.append("upload_preset", UPLOAD_PRESET);
      formData.append("folder", `zyren_store/${cleanFolder}`);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        return {
          url: data.secure_url || data.url,
          publicId: data.public_id,
          format: data.format,
          width: data.width,
          height: data.height,
        };
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error?.message || `HTTP ${res.status}: ${res.statusText}`;
        uploadErrors.push(`Unsigned direct upload: ${errMsg}`);
        console.warn("Direct unsigned Cloudinary notice:", errMsg);
      }
    } catch (err) {
      uploadErrors.push(`Unsigned direct network: ${err.message}`);
      console.warn("Direct unsigned upload network error:", err.message);
    }
  }

  // Strategy 2: Backend-generated signature for signed direct upload
  try {
    const sigRes = await fetchBackendApi("/cloudinary/signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder: cleanFolder }),
    });

    if (sigRes.ok) {
      const sigData = await sigRes.json();
      if (sigData.configured && sigData.signature) {
        const formData = new FormData();
        formData.append("file", processedFile);
        formData.append("api_key", sigData.apiKey);
        formData.append("timestamp", sigData.timestamp);
        formData.append("signature", sigData.signature);
        formData.append("folder", sigData.folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${sigData.cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (uploadRes.ok) {
          const data = await uploadRes.json();
          return {
            url: data.secure_url || data.url,
            publicId: data.public_id,
            format: data.format,
            width: data.width,
            height: data.height,
          };
        } else {
          const errData = await uploadRes.json().catch(() => ({}));
          uploadErrors.push(`Signed upload: ${errData.error?.message || uploadRes.statusText}`);
        }
      }
    }
  } catch (err) {
    uploadErrors.push(`Signed upload backend error: ${err.message}`);
  }

  // Strategy 3: Server-side proxy upload (reads file as base64 and posts to backend)
  try {
    let base64Data = processedFile;
    if (typeof processedFile !== "string") {
      base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(processedFile);
      });
    }

    const proxyRes = await fetchBackendApi("/cloudinary/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file: base64Data, folder: cleanFolder }),
    });

    if (proxyRes.ok) {
      const proxyData = await proxyRes.json();
      if (proxyData.success && proxyData.url) {
        return {
          url: proxyData.url,
          publicId: proxyData.publicId,
          format: proxyData.format,
          width: proxyData.width,
          height: proxyData.height,
        };
      }
    } else {
      const errData = await proxyRes.json().catch(() => ({}));
      uploadErrors.push(`Server proxy upload: ${errData.error || proxyRes.statusText}`);
    }
  } catch (err) {
    uploadErrors.push(`Server proxy error: ${err.message}`);
  }

  // If all strategies failed, throw descriptive error so caller knows and doesn't pollute database
  throw new Error(`Failed to upload image to Cloudinary: ${uploadErrors.join(" | ")}`);
}

/**
 * Generate optimized Cloudinary image delivery URL with transformations
 */
export function getOptimizedImageUrl(url, { width = 800, quality = "auto", crop = "fill" } = {}) {
  if (!url) return "";
  if (!url.includes("cloudinary.com")) return url;

  // Prevent double-transformations
  if (url.includes("/upload/w_") || url.includes("/upload/f_auto")) {
    return url;
  }

  const parts = url.split("/upload/");
  if (parts.length === 2) {
    const transform = `w_${width},q_${quality},c_${crop},f_auto`;
    return `${parts[0]}/upload/${transform}/${parts[1]}`;
  }
  return url;
}
