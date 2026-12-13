
import { randomUUID } from "node:crypto";

import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";

import { extractDocumentText } from "./text-extraction.service.js";
import { createTextChunks } from "./chunking.service.js";
import { generateEmbedding } from "./embedding.service.js";

// PROCESS DOCUMENT
export const processDocument = async (
  filePath: string,
  ownerId: string,
  replaceDocumentId?: string,
  originalFileName?: string
) => {
  const extractedDocument = await extractDocumentText(filePath);
  const fileName =
  originalFileName?.split(/[\\/]/).pop() ||
  extractedDocument.fileName;
  if (!extractedDocument.fullText.trim()) {
    throw new Error("The uploaded document contains no readable text");
  }

  const chunks = createTextChunks(extractedDocument.pages);

  if (chunks.length === 0) {
    throw new Error("No text chunks were generated");
  }

  let documentId: string;
  let documentVersion: number;
  let previousVersion: any = null;

  // Determine whether this is a new document or a replacement
  if (replaceDocumentId) {
    previousVersion = await Document.findOne({
      documentId: replaceDocumentId,
      ownerId,
      isActive: true,
      status: "completed",
    });

    if (!previousVersion) {
      throw new Error("Document to replace was not found");
    }

    documentId = replaceDocumentId;

    const latestVersion = await Document.findOne({
      documentId,
      ownerId,
    }).sort({ documentVersion: -1 });

    documentVersion = (latestVersion?.documentVersion || 1) + 1;
  } else {
    documentId = randomUUID();
    documentVersion = 1;
  }

  const records = [];

  try {
    // Generate embeddings for every chunk
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content);

      records.push({
        documentId,
        ownerId,
        fileName,
        documentVersion,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        embedding,
      });
    }

    // Create the new version as inactive initially
    await Document.create({
      documentId,
      ownerId,
      fileName,
      fileType: extractedDocument.fileType,
      documentVersion,
      isActive: false,
      totalChunks: records.length,
      status: "completed",
    });

    // Save chunks and embeddings
    await DocumentChunk.insertMany(records);

    // Activate the new version only after successful processing
    await Document.updateMany(
      {
        documentId,
        ownerId,
        isActive: true,
      },
      {
        $set: { isActive: false },
      }
    );

    const activationResult = await Document.updateOne(
      {
        documentId,
        ownerId,
        documentVersion,
      },
      {
        $set: { isActive: true },
      }
    );

    if (activationResult.matchedCount === 0) {
      throw new Error("Failed to activate the new document version");
    }

    return {
      documentId,
      fileName,
      fileType: extractedDocument.fileType,
      documentVersion,
      totalChunks: records.length,
      message: replaceDocumentId
        ? "New document version processed successfully"
        : "Document processed successfully",
    };
  } catch (error) {
    // Remove only the newly created version and its chunks
    await Document.deleteOne({
      documentId,
      ownerId,
      documentVersion,
    });

    await DocumentChunk.deleteMany({
      documentId,
      ownerId,
      documentVersion,
    });

    // Restore the previous version if this was a replacement
    if (previousVersion) {
      await Document.updateOne(
        {
          documentId,
          ownerId,
          documentVersion: previousVersion.documentVersion,
        },
        {
          $set: { isActive: true },
        }
      );
    }

    throw error;
  }
};

// GET ALL ACTIVE DOCUMENTS FOR A USER
export const getAllDocuments = async (ownerId: string) => {
  const documents = await Document.find({
    ownerId,
    isActive: true,
    status: "completed",
  })
    .select("-_id -__v")
    .sort({ createdAt: -1 })
    .lean();

  return documents;
};

// DELETE ALL VERSIONS OF A DOCUMENT FOR A USER
export const deleteDocument = async (
  documentId: string,
  ownerId: string
) => {
  const document = await Document.findOne({
    documentId,
    ownerId,
  }).sort({ documentVersion: -1 });

  if (!document) {
    throw new Error("Document not found");
  }

  // Delete chunks and embeddings from every version
  const deletedChunks = await DocumentChunk.deleteMany({
    documentId,
    ownerId,
  });

  // Delete metadata for every version
  await Document.deleteMany({
    documentId,
    ownerId,
  });

  return {
    documentId,
    fileName: document.fileName,
    deletedChunks: deletedChunks.deletedCount,
    message: "Document and all its versions deleted successfully",
  };
};

// GET ACTIVE DOCUMENT BY ID FOR A USER
export const getDocumentById = async (
  documentId: string,
  ownerId: string
) => {
  const document = await Document.findOne({
    documentId,
    ownerId,
    isActive: true,
    status: "completed",
  })
    .select("-_id -__v")
    .lean();

  if (!document) {
    throw new Error("Document not found");
  }

  return document;
};
