
import path from "node:path";
import { randomUUID } from "node:crypto";

import DocumentChunk from "../models/DocumentChunk.js";
import { extractDocumentText } from "./text-extraction.service.js";
import { createTextChunks } from "./chunking.service.js";
import { generateEmbedding } from "./embedding.service.js";

export const processDocument = async (
  filePath: string
) => {
  // Step 1: Extract document text.
  const extractedDocument = await extractDocumentText(filePath);

  if (!extractedDocument.fullText.trim()) {
    throw new Error("The uploaded document contains no readable text");
  }

  // Step 2: Split extracted text into chunks.
  const chunks = createTextChunks(extractedDocument.pages);

  if (chunks.length === 0) {
    throw new Error("No text chunks were generated");
  }

  // Step 3: Generate a unique document ID.
  const documentId = randomUUID();

  // Step 4: Generate embeddings and prepare MongoDB records.
  const records = [];

  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk.content);

    records.push({
      documentId,
      fileName: path.basename(filePath),
      documentVersion: 1,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      pageNumber: chunk.pageNumber,
      embedding,
    });
  }

  // Step 5: Save all chunks in MongoDB.
  await DocumentChunk.insertMany(records);

  return {
    documentId,
    fileName: extractedDocument.fileName,
    totalChunks: records.length,
    message: "Document processed successfully",
  };
};
