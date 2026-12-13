
import type {
  UploadResponse,
  DocumentListResponse,
  ChatResponse,
  ChatRequest,
} from "../types/rag.types";

import { getToken } from "./auth.service";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is missing");
}

// Common headers for all authenticated requests.
const getAuthHeaders = () => {
  const token = getToken();

  if (!token) {
    throw new Error("Please login to continue");
  }

  return {
    "x-auth-token": token,
  };
};

// Upload PDF or DOCX document.
// If replaceDocumentId is provided, a new version is created.
export const uploadDocument = async (
  file: File,
  replaceDocumentId?: string
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  if (replaceDocumentId) {
    formData.append("replaceDocumentId", replaceDocumentId);
  }

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Document upload failed");
  }

  return result;
};

// Get all uploaded documents.
export const getDocuments =
  async (): Promise<DocumentListResponse> => {
    const response = await fetch(`${API_URL}/documents`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch documents");
    }

    return result;
  };

// Ask a question about a selected document.
export const askQuestion = async (
  payload: ChatRequest
): Promise<ChatResponse> => {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to generate answer");
  }

  return result;
};

// Delete an uploaded document.
export const deleteDocument = async (
  documentId: string
): Promise<{ success: boolean; message: string }> => {
  const response = await fetch(
    `${API_URL}/documents/${documentId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete document");
  }

  return result;
};
