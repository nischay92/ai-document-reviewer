export type DocumentStatus = "uploaded" | "processing" | "reviewed" | "error";

export type SourceChunk = {
  chunkId?: string;
  text: string;
  score?: number;
  page?: number;
  metadata?: Record<string, unknown>;
};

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

export type Review = {
  id?: string;
  documentId?: string;
  summary: string;
  keyPoints: string[];
  risks: string[];
  missingSections: string[];
  unclearLanguage: string[];
  suggestions: string[];
  importantClauses: string[];
  confidenceScore: number;
  disclaimer: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
  createdAt?: string;
};

export type CompareResult = {
  summary: string;
  additions: string[];
  removals: string[];
  changes: string[];
  riskChanges: string[];
  sources?: SourceChunk[];
};

