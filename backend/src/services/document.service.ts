
import { randomUUID } from "node:crypto";

import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";

import { extractDocumentText } from "./text-extraction.service.js";
import { createTextChunks } from "./chunking.service.js";
import { generateEmbedding } from "./embedding.service.js";

// PROCESS DOCUMENT
export const processDocument = async (
  filePath: string,
  ownerId: string
) => {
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
        ownerId,
        fileName: extractedDocument.fileName,
        documentVersion: 1,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        embedding,
      });
    }

    // Save document metadata with ownerId
    await Document.create({
      documentId,
      ownerId,
      fileName: extractedDocument.fileName,
      fileType: extractedDocument.fileType,
      totalChunks: records.length,
      status: "completed",
    });

    // Save document chunks with ownerId
    await DocumentChunk.insertMany(records);

    return {
      documentId,
      fileName: extractedDocument.fileName,
      fileType: extractedDocument.fileType,
      totalChunks: records.length,
      message: "Document processed successfully",
    };
  } catch (error) {
    // Roll back only this user's document records
    await Document.deleteOne({
      documentId,
      ownerId,
    });

    await DocumentChunk.deleteMany({
      documentId,
      ownerId,
    });

    throw error;
  }
};

// GET ALL DOCUMENTS FOR A USER
export const getAllDocuments = async (ownerId: string) => {
  const documents = await Document.find({ ownerId })
    .select("-_id -__v")
    .sort({ createdAt: -1 })
    .lean();

  return documents;
};

// DELETE DOCUMENT FOR A USER
export const deleteDocument = async (
  documentId: string,
  ownerId: string
) => {
  // Find document belonging to this user only
  const document = await Document.findOne({
    documentId,
    ownerId,
  });

  if (!document) {
    throw new Error("Document not found");
  }

  // Delete associated chunks and embeddings
  const deletedChunks = await DocumentChunk.deleteMany({
    documentId,
    ownerId,
  });

  // Delete document metadata
  await Document.deleteOne({
    documentId,
    ownerId,
  });

  return {
    documentId,
    fileName: document.fileName,
    deletedChunks: deletedChunks.deletedCount,
    message: "Document deleted successfully",
  };
};

// GET DOCUMENT BY ID FOR A USER
export const getDocumentById = async (
  documentId: string,
  ownerId: string
) => {
  const document = await Document.findOne({
    documentId,
    ownerId,
  })
    .select("-_id -__v")
    .lean();

  if (!document) {
    throw new Error("Document not found");
  }

  return document;
};
