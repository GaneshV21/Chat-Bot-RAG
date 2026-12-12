
import { Router } from "express";

import { uploadDocument } from "../utils/file.utils.js";
import { uploadAndProcessDocument } from "../controllers/rag.controller.js";

const router = Router();

router.post(
  "/upload",
  uploadDocument.single("file"),
  uploadAndProcessDocument
);

export default router;
