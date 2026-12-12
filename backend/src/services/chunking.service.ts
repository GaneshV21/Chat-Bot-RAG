
import type { ExtractedPage } from "./text-extraction.service.js";

export interface TextChunk {
  chunkIndex: number;
  pageNumber: number;
  content: string;
}

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;

export const createTextChunks = (
  pages: ExtractedPage[]
): TextChunk[] => {
  const chunks: TextChunk[] = [];

  let chunkIndex = 0;

  for (const page of pages) {
    const text = page.content.replace(/\s+/g, " ").trim();

    if (!text) {
      continue;
    }

    let start = 0;

    while (start < text.length) {
      let end = Math.min(start + CHUNK_SIZE, text.length);

      // Try to split at a word boundary.
      if (end < text.length) {
        const boundary = text.lastIndexOf(" ", end);

        if (boundary > start + CHUNK_SIZE * 0.6) {
          end = boundary;
        }
      }

      const content = text.slice(start, end).trim();

      if (content) {
        chunks.push({
          chunkIndex: chunkIndex++,
          pageNumber: page.pageNumber,
          content,
        });
      }

      if (end >= text.length) {
        break;
      }

      // Keep some previous text for context.
      start = Math.max(end - CHUNK_OVERLAP, start + 1);
    }
  }

  return chunks;
};
