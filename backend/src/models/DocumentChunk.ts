
import { Schema, model, InferSchemaType } from "mongoose";

const documentChunkSchema = new Schema(
  {
    documentId: {
      type: String,
      required: true,
      index: true,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    documentVersion: {
      type: Number,
      required: true,
      default: 1,
    },

    chunkIndex: {
      type: Number,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    pageNumber: {
      type: Number,
      default: null,
    },

    embedding: {
      type: [Number],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

documentChunkSchema.index(
  {
    documentId: 1,
    documentVersion: 1,
    chunkIndex: 1,
  },
  {
    unique: true,
  }
);

// Improve owner-specific version retrieval.
documentChunkSchema.index({
  ownerId: 1,
  documentId: 1,
  documentVersion: 1,
});

export type DocumentChunkType = InferSchemaType<
  typeof documentChunkSchema
>;

const DocumentChunk = model(
  "DocumentChunk",
  documentChunkSchema
);

export default DocumentChunk;
