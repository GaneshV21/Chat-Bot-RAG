
import { Router } from "express";

import { uploadDocument } from "../utils/file.utils.js";

import {
  uploadAndProcessDocument,
  chatWithDocument,
  listDocuments,
  removeDocument,
  getDocumentDetails
} from "../controllers/rag.controller.js";

const router = Router();

router.post(
  "/upload",
  uploadDocument.single("file"),
  uploadAndProcessDocument
);

router.post("/chat", chatWithDocument);

router.get("/documents", listDocuments);

router.delete("/documents/:documentId", removeDocument);

router.get("/documents/:documentId", getDocumentDetails);

export default router;
