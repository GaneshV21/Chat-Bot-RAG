
import DocumentChunk from "../models/DocumentChunk.js";
import { generateEmbedding } from "./embedding.service.js";

const MINIMUM_SCORE = 0.80;
const VECTOR_INDEX_NAME = "document_vector_index";

export interface SearchOptions {
  question: string;
  documentId: string;
  limit?: number;
}

export interface RetrievedChunk {
  _id: string;
  documentId: string;
  fileName: string;
  content: string;
  pageNumber: number | null;
  chunkIndex: number;
  score: number;
}

export const searchRelevantChunks = async ({
  question,
  documentId,
  limit = 5,
}: SearchOptions): Promise<RetrievedChunk[]> => {
  if (!question.trim()) {
    throw new Error("Question cannot be empty");
  }

  if (!documentId.trim()) {
    throw new Error("Document ID is required");
  }

  // Convert the user's question into an embedding.
  const queryEmbedding = await generateEmbedding(
    question,
    "RETRIEVAL_QUERY"
  );

  // Search for the most similar chunks belonging to this document.
  const results = await DocumentChunk.aggregate<RetrievedChunk>([
    {
      $vectorSearch: {
        index: VECTOR_INDEX_NAME,
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 100,
        limit,
        filter: {
          documentId,
        },
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        fileName: 1,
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
  const filteredResults = results.filter(
    (item) => item.score >= MINIMUM_SCORE
  );
  return filteredResults;
};
