
import fs from "node:fs/promises";
import path from "node:path";
import mammoth from "mammoth";
// Directly import the canvas shim so Vercel includes it in the function bundle.
import "@napi-rs/canvas";
import { PDFParse } from "pdf-parse";

export interface ExtractedPage {
  pageNumber: number;
  content: string;
}

export interface ExtractedDocument {
  fileName: string;
  fileType: "pdf" | "docx";
  pages: ExtractedPage[];
  fullText: string;
}

export const extractDocumentText = async (
  filePath: string
): Promise<ExtractedDocument> => {
  const fileName = path.basename(filePath);
  const extension = path.extname(fileName).toLowerCase();

  if (extension === ".pdf") {
    const fileBuffer = await fs.readFile(filePath);

    const parser = new PDFParse({
      data: new Uint8Array(fileBuffer),
    });

    try {
      const result = await parser.getText();

      const pages: ExtractedPage[] = result.pages.map((page) => ({
        pageNumber: page.num,
        content: page.text.trim(),
      }));

      return {
        fileName,
        fileType: "pdf",
        pages,
        fullText: pages.map((page) => page.content).join("\n\n"),
      };
    } finally {
      await parser.destroy();
    }
  }

  if (extension === ".docx") {
    const result = await mammoth.extractRawText({
      path: filePath,
    });

    const fullText = result.value.trim();

    return {
      fileName,
      fileType: "docx",
      pages: [
        {
          pageNumber: 1,
          content: fullText,
        },
      ],
      fullText,
    };
  }

  throw new Error("Unsupported file format. Upload PDF or DOCX.");
};
