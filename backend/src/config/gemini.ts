import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing in .env");
}

export const gemini = new GoogleGenAI({
  apiKey,
});

export const CHAT_MODEL =
  process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite";

export const EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
