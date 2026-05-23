import type { Request } from "express";

export type AuthenticatedUser = {
  uid: string;
  email?: string;
};

export type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

export type DocumentStatus = "uploaded" | "processing" | "reviewed" | "error";

export type DocumentRecord = {
  id: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  status: DocumentStatus;
  vectorCollectionId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
};

export type SourceChunk = {
  chunkId?: string;
  text: string;
  score?: number;
  page?: number;
  metadata?: Record<string, unknown>;
};

export type ReviewRecord = {
  id?: string;
  documentId: string;
  userId: string;
  summary: string;
  keyPoints: string[];
  risks: string[];
  missingSections: string[];
  unclearLanguage: string[];
  suggestions: string[];
  importantClauses: string[];
  confidenceScore: number;
  disclaimer: string;
  createdAt?: string;
};

