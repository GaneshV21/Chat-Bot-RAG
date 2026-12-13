
import DocumentChunk from "../models/DocumentChunk.js";
import { generateEmbedding } from "./embedding.service.js";

const MINIMUM_SCORE = 0.80;
const VECTOR_INDEX_NAME = "document_vector_index";

export interface SearchOptions {
  question: string;
  documentId: string;
  ownerId: string;
  documentVersion: number;
  limit?: number;
}

export interface RetrievedChunk {
  _id: string;
  documentId: string;
  ownerId: string;
  fileName: string;
  documentVersion: number;
  content: string;
  pageNumber: number | null;
  chunkIndex: number;
  score: number;
}

export const searchRelevantChunks = async ({
  question,
  documentId,
  ownerId,
  documentVersion,
  limit = 5,
}: SearchOptions): Promise<RetrievedChunk[]> => {
  if (!question.trim()) {
    throw new Error("Question cannot be empty");
  }

  if (!documentId.trim()) {
    throw new Error("Document ID is required");
  }

  if (!ownerId.trim()) {
    throw new Error("User authentication is required");
  }

  if (!Number.isInteger(documentVersion) || documentVersion < 1) {
    throw new Error("Invalid document version");
  }

  // Convert the user's question into an embedding.
  const queryEmbedding = await generateEmbedding(
    question,
    "RETRIEVAL_QUERY"
  );

  // Retrieve chunks belonging to this user,
  // document, and exact document version.
  const results = await DocumentChunk.aggregate<RetrievedChunk>([
    {
      $vectorSearch: {
        index: VECTOR_INDEX_NAME,
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 100,
        limit,
        filter: {
          documentId: { $eq: documentId },
          ownerId: { $eq: ownerId },
          documentVersion: { $eq: documentVersion },
        },
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        ownerId: 1,
        fileName: 1,
        documentVersion: 1,
        content: 1,
        pageNumber: 1,
        chunkIndex: 1,
        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
  ]);

  // Remove results below the similarity threshold.
  return results.filter(
    (item) => item.score >= MINIMUM_SCORE
  );
};
