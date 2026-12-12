
import {
  gemini,
  EMBEDDING_MODEL,
} from "../config/gemini.js";

export type EmbeddingTaskType =
  | "RETRIEVAL_DOCUMENT"
  | "RETRIEVAL_QUERY";

export const generateEmbedding = async (
  text: string,
  taskType: EmbeddingTaskType = "RETRIEVAL_DOCUMENT"
): Promise<number[]> => {
  if (!text.trim()) {
    throw new Error("Cannot generate embedding for empty text");
  }

  try {
    const response = await gemini.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: text,
      config: {
        taskType,
      },
    });

    const embedding = response.embeddings?.[0]?.values;

    if (!embedding || embedding.length === 0) {
      throw new Error("Gemini returned an empty embedding");
    }

    return embedding;
  } catch (error) {
    console.error("Embedding generation failed:", error);
    throw error;
  }
};
