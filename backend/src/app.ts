
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { connectDatabase } from "./config/database.js";
import ragRoutes from "./routes/rag.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Vercel can load src/app.ts directly without running src/server.ts.
// Ensure MongoDB is connected before any route performs a database query.
app.use(async (_req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("Request database connection failed:", error);
    res.status(503).json({
      success: false,
      message: "Database is temporarily unavailable",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/rag", ragRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "SmartDoc AI API is running",
    database: "connected",
  });
});

export default app;
