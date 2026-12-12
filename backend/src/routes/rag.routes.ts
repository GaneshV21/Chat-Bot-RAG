
import { Router } from "express";

import { uploadDocument } from "../utils/file.utils.js";

import {
  uploadAndProcessDocument,
  chatWithDocument,
} from "../controllers/rag.controller.js";

const router = Router();

router.post(
  "/upload",
  uploadDocument.single("file"),
  uploadAndProcessDocument
);

router.post("/chat", chatWithDocument);

export default router;
