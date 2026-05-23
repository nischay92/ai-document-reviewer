import { Router } from "express";
import multer from "multer";
import {
  chatWithDocument,
  compareDocuments,
  generateReport,
  getDocument,
  listDocuments,
  processDocument,
  reviewDocument,
  summarizeDocument,
  uploadDocument
} from "../controllers/documentController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = new Set([
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ]);
    cb(null, allowed.has(file.mimetype));
  }
});

export const documentRoutes = Router();

documentRoutes.post("/upload", upload.single("file"), uploadDocument);
documentRoutes.get("/", listDocuments);
documentRoutes.post("/compare", compareDocuments);
documentRoutes.get("/:id", getDocument);
documentRoutes.post("/:id/process", processDocument);
documentRoutes.post("/:id/summarize", summarizeDocument);
documentRoutes.post("/:id/review", reviewDocument);
documentRoutes.post("/:id/chat", chatWithDocument);
documentRoutes.get("/:id/report", generateReport);

