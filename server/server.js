import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import emailRoutes from "./routes/email.js";
import cloudinaryRoutes from "./routes/cloudinary.js";
import accountsRoutes from "./routes/accounts.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Health check handler
const healthHandler = (req, res) => {
  res.json({
    status: "ok",
    service: "Zyren Store Backend",
    port: PORT,
    timestamp: new Date().toISOString(),
    brevoConfigured: Boolean(process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.length > 5),
    cloudinaryConfigured: Boolean(process.env.CLOUDINARY_API_KEY)
  });
};

app.get("/api/health", healthHandler);
app.get("/health", healthHandler);
app.get("/api", healthHandler);

// Routes (supporting both /api/* and direct /* for Vercel serverless functions)
app.use("/api/email", emailRoutes);
app.use("/email", emailRoutes);

app.use("/api/cloudinary", cloudinaryRoutes);
app.use("/cloudinary", cloudinaryRoutes);

app.use("/api/accounts", accountsRoutes);
app.use("/accounts", accountsRoutes);

// Only listen on port in local/standalone environment (Vercel uses serverless handler)
if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`Zyren Store Backend Server running on http://localhost:${PORT}`);
    console.log(`API Health Check: http://localhost:${PORT}/api/health`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" || err.code === "EACCES") {
      console.error(`⚠️ Port ${PORT} is unavailable (${err.code}). Please ensure another instance is not running or choose a different port in .env.`);
    } else {
      console.error("Backend Server Error:", err);
    }
  });
}

export default app;
