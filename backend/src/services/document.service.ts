
import path from "node:path";
import { randomUUID } from "node:crypto";

import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";

import { extractDocumentText } from "./text-extraction.service.js";
import { createTextChunks } from "./chunking.service.js";
import { generateEmbedding } from "./embedding.service.js";

export const processDocument = async (filePath: string) => {
  const extractedDocument = await extractDocumentText(filePath);

  if (!extractedDocument.fullText.trim()) {
    throw new Error("The uploaded document contains no readable text");
  }

  const chunks = createTextChunks(extractedDocument.pages);

  if (chunks.length === 0) {
    throw new Error("No text chunks were generated");
  }

  const documentId = randomUUID();

  const records = [];

  try {
    // Generate embeddings for every chunk
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content);

      records.push({
        documentId,
        fileName: extractedDocument.fileName,
        documentVersion: 1,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        embedding,
      });
    }

    // Save document metadata
    await Document.create({
      documentId,
      fileName: extractedDocument.fileName,
      fileType: extractedDocument.fileType,
      totalChunks: records.length,
      status: "completed",
    });

    // Save document chunks and embeddings
    await DocumentChunk.insertMany(records);

    return {
      documentId,
      fileName: extractedDocument.fileName,
      fileType: extractedDocument.fileType,
      totalChunks: records.length,
      message: "Document processed successfully",
    };
  } catch (error) {
    // Roll back partial database records if processing fails
    await Document.deleteOne({ documentId });
    await DocumentChunk.deleteMany({ documentId });

    throw error;
  }
};


export const getAllDocuments = async () => {
  const documents = await Document.find()
    .select("-_id -__v")
    .sort({ createdAt: -1 })
    .lean();

  return documents;
};


export const deleteDocument = async (documentId: string) => {
  // Check whether the document exists
  const document = await Document.findOne({ documentId });

  if (!document) {
    throw new Error("Document not found");
  }

  // Delete all associated chunks and embeddings
  const deletedChunks = await DocumentChunk.deleteMany({
    documentId,
  });

  // Delete document metadata
  await Document.deleteOne({ documentId });

  return {
    documentId,
    fileName: document.fileName,
    deletedChunks: deletedChunks.deletedCount,
    message: "Document deleted successfully",
  };
};


export const getDocumentById = async (documentId: string) => {
  const document = await Document.findOne({ documentId })
    .select("-_id -__v")
    .lean();

  if (!document) {
    throw new Error("Document not found");
  }

  return document;
};


