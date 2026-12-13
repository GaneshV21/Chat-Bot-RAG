
export interface Document {
  documentId: string;
  fileName: string;
  fileType: "pdf" | "docx";
  totalChunks: number;
  status: "processing" | "completed" | "failed";
  createdAt?: string;
}

export interface UploadResponse {
  success: boolean;
  data: {
    documentId: string;
    fileName: string;
    fileType: "pdf" | "docx";
    totalChunks: number;
    message: string;
  };
}

export interface DocumentListResponse {
  success: boolean;
  data: Document[];
}

export interface ChatRequest {
  documentId: string;
  question: string;
}

export interface ChatSource {
  sourceId: string;
  fileName: string;
  pageNumber: number | null;
  chunkIndex: number;
  content: string;
  score: number;
}

export interface ChatResponse {
  success: boolean;
  data: {
    answer: string;
    sources: ChatSource[];
  };
}

export interface ApiError {
  success: false;
  message: string;
}
