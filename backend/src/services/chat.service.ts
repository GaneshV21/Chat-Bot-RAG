
import {
  gemini,
  CHAT_MODEL,
} from "../config/gemini.js";

import { searchRelevantChunks } from "./vector-search.service.js";

interface ChatInput {
  question: string;
  documentId: string;
}

export const generateRagAnswer = async ({
  question,
  documentId,
}: ChatInput) => {
  // Step 1: Retrieve relevant chunks from MongoDB.
  const relevantChunks = await searchRelevantChunks({
    question,
    documentId,
    limit: 5,
  });

  if (relevantChunks.length === 0) {
    return {
      answer: "I couldn't find relevant information in the uploaded document.",
      sources: [],
    };
  }

  // Step 2: Prepare document context.
  const context = relevantChunks
    .map(
      (chunk, index) => `
Source ${index + 1}
Page: ${chunk.pageNumber ?? "Unknown"}
Content: ${chunk.content}
`
    )
    .join("\n");

  // Step 3: Create the Gemini prompt.
  const prompt = `
You are a document question-answering assistant.

Answer the user's question using ONLY the provided document context.

Rules:
1. Do not invent information.
2. If the answer is not available in the context, say so.
3. Keep the answer clear and relevant.
4. Mention page numbers when referencing information.
5. Do not use outside knowledge.

DOCUMENT CONTEXT:
${context}

USER QUESTION:
${question}

ANSWER:
`;

  // Step 4: Generate the answer using Gemini.
  const response = await gemini.models.generateContent({
    model: CHAT_MODEL,
    contents: prompt,
  });

  const answer = response.text?.trim();

  if (!answer) {
    throw new Error("Gemini did not generate an answer");
  }

  // Step 5: Return answer and source information.
  return {
    answer,
    sources: relevantChunks.map((chunk) => ({
      pageNumber: chunk.pageNumber,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      score: chunk.score,
    })),
  };
};
