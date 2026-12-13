
import { Schema, model, InferSchemaType } from "mongoose";

const documentSchema = new Schema(
  {
    // Unique ID for the logical document.
    documentId: {
      type: String,
      required: true,
    },

    // User who owns this document.
    ownerId: {
      type: String,
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    fileType: {
      type: String,
      enum: ["pdf", "docx"],
      required: true,
    },

    // Version number of this document.
    documentVersion: {
      type: Number,
      required: true,
      default: 1,
    },

    // Identifies the currently active version.
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },

    totalChunks: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  }
);

// Each version must be unique within its logical document.
documentSchema.index(
  { documentId: 1, documentVersion: 1 },
  { unique: true }
);

// Efficiently find active documents belonging to a user.
documentSchema.index({
  ownerId: 1,
  documentId: 1,
  isActive: 1,
});

export type DocumentType = InferSchemaType<typeof documentSchema>;

const Document = model("Document", documentSchema);

export default Document;