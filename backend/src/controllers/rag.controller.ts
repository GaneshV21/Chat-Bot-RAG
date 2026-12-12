
import type { Request, Response } from "express";
import fs from "node:fs/promises";

import { processDocument } from "../services/document.service.js";
import { generateRagAnswer } from "../services/chat.service.js";
import { getAllDocuments } from "../services/document.service.js";
import { deleteDocument } from "../services/document.service.js";
import { getDocumentById } from "../services/document.service.js";

export const uploadAndProcessDocument = async (
  req: Request,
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
    const result = await processDocument(req.file.path);

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Document processing failed:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Document processing failed",
    });
  } finally {
    // Remove the temporary uploaded file after processing.
    await fs.unlink(req.file.path).catch((error) => {
      console.error("Uploaded file cleanup failed:", error);
    });
  }
};

export const chatWithDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { documentId, question } = req.body;

    // Validate request body.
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

    // Generate answer using RAG.
    const result = await generateRagAnswer({
      documentId,
      question,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("RAG chat failed:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to generate answer",
    });
  }
};


export const listDocuments = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const documents = await getAllDocuments();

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


export const removeDocument = async (
  req: Request,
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

    const result = await deleteDocument(documentId);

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


export const getDocumentDetails = async (
  req: Request,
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

    const document = await getDocumentById(documentId);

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


