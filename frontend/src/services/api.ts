import axios from "axios";
import { auth } from "../firebase";
import { ChatMessage, CompareResult, DocumentRecord, Review } from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
});

api.interceptors.request.use(async config => {
  const token = await auth.currentUser?.getIdToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<{ document: DocumentRecord }>("/api/documents/upload", formData);
  return data.document;
}

export async function listDocuments() {
  const { data } = await api.get<{ documents: DocumentRecord[] }>("/api/documents");
  return data.documents;
}

export async function getDocument(id: string) {
  const { data } = await api.get<{ document: DocumentRecord }>(`/api/documents/${id}`);
  return data.document;
}

export async function processDocument(id: string) {
  const { data } = await api.post<{ document: DocumentRecord }>(`/api/documents/${id}/process`);
  return data.document;
}

export async function summarizeDocument(id: string) {
  const { data } = await api.post<{ summary: string; sources: unknown[] }>(`/api/documents/${id}/summarize`);
  return data;
}

export async function reviewDocument(id: string) {
  const { data } = await api.post<{ review: Review }>(`/api/documents/${id}/review`);
  return data.review;
}

export async function askDocument(id: string, message: string) {
  const { data } = await api.post<{ answer: string; sources: unknown[]; conversationId: string }>(
    `/api/documents/${id}/chat`,
    { message }
  );
  return data;
}

export async function compareDocuments(baseDocumentId: string, comparisonDocumentId: string) {
  const { data } = await api.post<{ comparison: CompareResult }>("/api/documents/compare", {
    baseDocumentId,
    comparisonDocumentId
  });
  return data.comparison;
}

export async function getReport(id: string) {
  const { data } = await api.get<{ report: string }>(`/api/documents/${id}/report`);
  return data.report;
}

export type { ChatMessage };

