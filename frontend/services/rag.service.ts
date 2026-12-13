
import type {
  UploadResponse,
  DocumentListResponse,
  ChatResponse,
  ChatRequest,
} from "../types/rag.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is missing");
}

// Upload PDF or DOCX document.
export const uploadDocument = async (
  file: File
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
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
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete document");
  }

  return result;
};
