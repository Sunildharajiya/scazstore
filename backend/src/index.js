import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { mongoConnect } from "./db/mongodb_connection.js";
import { mainRouter } from "./router/main.router.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Note: If using credentials: true with a browser frontend, replace "*" with your frontend URL (e.g., ["https://vercel.app"])
app.use(cors({
  origin: ["*"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Ensure MongoDB connects before handling incoming serverless requests
app.use(async (_req, res, next) => {
  try {
    await mongoConnect();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});

app.get("/h", (_req, res) => {
  res.status(200).json({ success: true, message: "ScazStore API is running." });
});

app.use("/api", mainRouter);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Run app.listen() only when running locally (not on Vercel)
if (!process.env.VERCEL) {
  const startServer = async () => {
    try {
      await mongoConnect();
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`ScazStore API listening on port ${PORT}.`);
      });
    } catch (error) {
      console.error("Server startup failed:", error.message);
      process.exit(1);
    }
  };
  startServer();
}

// Required export for Vercel
export default app;
