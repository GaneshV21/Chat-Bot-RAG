
import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import fs from "node:fs/promises";

import {
  processDocument,
  getAllDocuments,
  deleteDocument,
  getDocumentById,
} from "../services/document.service.js";

import { generateRagAnswer } from "../services/chat.service.js";

// UPLOAD DOCUMENT
export const uploadAndProcessDocument = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.file) {
    res.status(400).json({
      success: false,
      message: "Please upload a PDF or DOCX file",
    });
    return;
  }

  try {
    const ownerId = req.userId!;

    // Optional ID when replacing an existing document
    const replaceDocumentId = req.body.replaceDocumentId;

    if (
      replaceDocumentId !== undefined &&
      (typeof replaceDocumentId !== "string" ||
        !replaceDocumentId.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid replaceDocumentId",
      });
      return;
    }

    const result = await processDocument(
      req.file.path,
      ownerId,
      replaceDocumentId,
      req.file.originalname
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Document processing failed:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Document processing failed";

    const statusCode =
      message === "Document to replace was not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  } finally {
    await fs.unlink(req.file.path).catch((error) => {
      console.error("Uploaded file cleanup failed:", error);
    });
  }
};

// CHAT WITH DOCUMENT
export const chatWithDocument = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { documentId, question } = req.body;

    if (
      typeof documentId !== "string" ||
      !documentId.trim() ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "documentId and question are required",
      });
      return;
    }

    const ownerId = req.userId!;

    // Verify that the document belongs to the authenticated user.
    const document = await getDocumentById(documentId, ownerId);

    const result = await generateRagAnswer({
      documentId,
      ownerId,
      documentVersion: document.documentVersion,
      question,
    });
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("RAG chat failed:", error);

    const message =
      error instanceof Error ? error.message : "Failed to generate answer";

    const statusCode = message === "Document not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// LIST USER DOCUMENTS
export const listDocuments = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const documents = await getAllDocuments(req.userId!);

    res.status(200).json({
      success: true,
      totalDocuments: documents.length,
      data: documents,
    });
  } catch (error) {
    console.error("List documents failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve documents",
    });
  }
};

// DELETE USER DOCUMENT
export const removeDocument = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { documentId } = req.params;

    if (!documentId || typeof documentId !== "string") {
      res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
      return;
    }

    const result = await deleteDocument(
      documentId,
      req.userId!
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete document";

    const statusCode = message === "Document not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// GET USER DOCUMENT DETAILS
export const getDocumentDetails = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const documentId = req.params.documentId;

    if (typeof documentId !== "string" || !documentId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid document ID is required",
      });
      return;
    }

    const document = await getDocumentById(
      documentId,
      req.userId!
    );

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve document";

    const statusCode = message === "Document not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
