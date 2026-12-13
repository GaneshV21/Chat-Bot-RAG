
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;
let connectionPromise: Promise<void> | null = null;

export const connectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) return;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 10_000 })
      .then(() => {
        console.log("MongoDB Atlas connected successfully");
      })
      .catch((error: unknown) => {
        console.error("MongoDB connection failed:", error);
        throw error;
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  await connectionPromise;
};
