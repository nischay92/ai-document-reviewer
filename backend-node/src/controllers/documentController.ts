import type { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../types/index.js";
import { invokeTool } from "../mcp/toolRegistry.js";
import { getUserDocument, listUserDocuments } from "../services/documentService.js";

export async function uploadDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) return res.status(400).json({ error: "Missing file" });
    const result = await invokeTool("document.upload", { userId: req.user!.uid, file: req.file });
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

export async function listDocuments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json({ documents: await listUserDocuments(req.user!.uid) });
  } catch (error) {
    return next(error);
  }
}

export async function getDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json({ document: await getUserDocument(req.user!.uid, String(req.params.id)) });
  } catch (error) {
    return next(error);
  }
}

export async function processDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(await invokeTool("document.ingest", { userId: req.user!.uid, documentId: String(req.params.id) }));
  } catch (error) {
    return next(error);
  }
}

export async function summarizeDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(await invokeTool("document.summarize", { userId: req.user!.uid, documentId: String(req.params.id) }));
  } catch (error) {
    return next(error);
  }
}

export async function reviewDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(await invokeTool("document.review", { userId: req.user!.uid, documentId: String(req.params.id) }));
  } catch (error) {
    return next(error);
  }
}

export async function chatWithDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(
      await invokeTool("document.ask_question", {
        userId: req.user!.uid,
        documentId: String(req.params.id),
        message: req.body.message
      })
    );
  } catch (error) {
    return next(error);
  }
}

export async function compareDocuments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(await invokeTool("document.compare_versions", { userId: req.user!.uid, ...req.body }));
  } catch (error) {
    return next(error);
  }
}

export async function generateReport(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    return res.json(await invokeTool("document.generate_report", { userId: req.user!.uid, documentId: String(req.params.id) }));
  } catch (error) {
    return next(error);
  }
}
