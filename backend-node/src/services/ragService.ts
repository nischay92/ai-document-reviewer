import axios from "axios";

const rag = axios.create({
  baseURL: process.env.RAG_SERVICE_URL || "http://localhost:8000",
  timeout: 120000
});

export async function ragIngest(payload: unknown) {
  const { data } = await rag.post("/rag/ingest", payload);
  return data;
}

export async function ragSummarize(payload: unknown) {
  const { data } = await rag.post("/rag/summarize", payload);
  return data;
}

export async function ragReview(payload: unknown) {
  const { data } = await rag.post("/rag/review", payload);
  return data;
}

export async function ragAsk(payload: unknown) {
  const { data } = await rag.post("/rag/ask", payload);
  return data;
}

export async function ragCompare(payload: unknown) {
  const { data } = await rag.post("/rag/compare", payload);
  return data;
}

export async function ragReport(payload: unknown) {
  const { data } = await rag.post("/rag/report", payload);
  return data;
}

