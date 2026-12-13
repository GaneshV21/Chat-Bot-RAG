import { Schema, model, InferSchemaType } from "mongoose";

const documentSchema = new Schema(
  {
    documentId: {
      type: String,
      required: true,
      unique: true,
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
    fileType: {
      type: String,
      enum: ["pdf", "docx"],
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

export type DocumentType = InferSchemaType<typeof documentSchema>;

const Document = model("Document", documentSchema);

export default Document;