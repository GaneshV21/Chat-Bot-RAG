
import {
  gemini,
  CHAT_MODEL,
} from "../config/gemini.js";

import {
  searchRelevantChunks,
  type RetrievedChunk,
} from "./vector-search.service.js";

interface ChatSource {
  sourceId: string;
  fileName: string;
  pageNumber: number | null;
  chunkIndex: number;
  content: string;
  score: number;
}

interface ChatResponse {
  answer: string;
  sources: ChatSource[];
}

const removeDuplicateChunks = (
  chunks: RetrievedChunk[]
): RetrievedChunk[] => {
  const seen = new Set<string>();

  return chunks.filter((chunk) => {
    const normalizedContent = chunk.content
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

    if (seen.has(normalizedContent)) {
      return false;
    }

    seen.add(normalizedContent);
    return true;
  });
};

const removeLeadingOverlap = (
  previousContent: string,
  currentContent: string
): string => {
  const maxOverlap = Math.min(
    300,
    previousContent.length,
    currentContent.length
  );

  for (let overlap = maxOverlap; overlap >= 30; overlap--) {
    const previousEnd = previousContent.slice(-overlap);
    const currentStart = currentContent.slice(0, overlap);

    if (previousEnd === currentStart) {
      return currentContent.slice(overlap).trim();
    }
  }

  return currentContent;
};

const prepareContext = (sources: ChatSource[]): string => {
  const orderedSources = [...sources].sort(
    (a, b) => a.chunkIndex - b.chunkIndex
  );

  let previousContent = "";

  return orderedSources
    .map((source) => {
      const content = previousContent
        ? removeLeadingOverlap(previousContent, source.content)
        : source.content;

      previousContent = source.content;

      return `
[${source.sourceId}]
Page: ${source.pageNumber ?? "Not available"}
Chunk: ${source.chunkIndex}

${content}
`;
    })
    .join("\n\n");
};

// Main RAG function
export const generateRagAnswer = async ({
  question,
  documentId,
  ownerId,
}: {
  question: string;
  documentId: string;
  ownerId: string;
}): Promise<ChatResponse> => {
  if (!question.trim()) {
    throw new Error("Question cannot be empty");
  }

  if (!documentId.trim()) {
    throw new Error("Document ID is required");
  }

  if (!ownerId.trim()) {
    throw new Error("User authentication is required");
  }

  // 1. Retrieve chunks belonging to this user and document.
  const retrievedChunks = await searchRelevantChunks({
    question,
    documentId,
    ownerId,
    limit: 5,
  });

  if (retrievedChunks.length === 0) {
    return {
      answer:
        "I couldn't find relevant information in the uploaded document.",
      sources: [],
    };
  }

  // 2. Remove duplicate chunks.
  const uniqueChunks = removeDuplicateChunks(retrievedChunks);

  // 3. Prepare source references.
  const sources: ChatSource[] = uniqueChunks.map(
    (chunk, index) => ({
      sourceId: `Source ${index + 1}`,
      fileName: chunk.fileName,
      pageNumber: chunk.pageNumber,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      score: chunk.score,
    })
  );

  // 4. Prepare document context.
  const context = prepareContext(sources);

  // 5. Generate answer using Gemini.
  const prompt = `
You are a document-based RAG assistant.

Answer the user's question using ONLY the information
provided in the document context below.

Instructions:
1. Do not invent information.
2. If the answer is not available in the context,
   clearly say that the document does not contain the answer.
3. Use multiple sources when required.
4. Keep the answer clear and structured.
5. Include source citations such as [Source 1].
6. Do not cite a source unless it supports the statement.
7. Preserve technical names, API paths, service names,
   and numbers accurately.

DOCUMENT CONTEXT:

${context}

USER QUESTION:

${question}

ANSWER:
`;

  const response = await gemini.models.generateContent({
    model: CHAT_MODEL,
    contents: prompt,
  });

  const answer =
    response.text?.trim() ||
    "I couldn't generate an answer from the document.";

  // 6. Return answer and source information.
  return {
    answer,
    sources,
  };
};
