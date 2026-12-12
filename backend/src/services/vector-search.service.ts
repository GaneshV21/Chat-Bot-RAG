
import DocumentChunk from "../models/DocumentChunk.js";
import { generateEmbedding } from "./embedding.service.js";

interface SearchOptions {
  question: string;
  documentId: string;
  limit?: number;
}

export const searchRelevantChunks = async ({
  question,
  documentId,
  limit = 5,
}: SearchOptions) => {
  // Step 1: Convert the user's question into an embedding.
  const queryEmbedding = await generateEmbedding(
    question,
    "RETRIEVAL_QUERY"
  );

  // Step 2: Search MongoDB Atlas Vector Search.
  const results = await DocumentChunk.aggregate([
    {
      $vectorSearch: {
        index: "document_vector_index",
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

  return results;
};
