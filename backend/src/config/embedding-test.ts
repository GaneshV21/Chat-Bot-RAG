
import { generateEmbedding } from "../services/embedding.service.js";

const testEmbedding = async () => {
  try {
    const text =
      "RAG retrieves relevant information from documents to answer user questions.";

    const embedding = await generateEmbedding(text);

    console.log("Embedding generated successfully");
    console.log("Vector dimensions:", embedding.length);
    console.log("First 5 values:", embedding.slice(0, 5));
  } catch (error) {
    console.error("Embedding test failed:", error);
  }
};

testEmbedding();
