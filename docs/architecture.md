# Architecture

## Overview

AI Document Reviewer is composed of three services:

- React/Vite frontend for user experience and Firebase client auth.
- Node.js/Express backend API for authenticated document operations, Firebase Admin access, Firestore, Storage, and MCP-style tool orchestration.
- Python/FastAPI RAG service for parsing, chunking, embeddings, Firestore vector persistence, retrieval, Gemini generation, comparison, and reports.

## System Diagram

```mermaid
flowchart LR
  User["Authenticated User"] --> Frontend["React + Vite Frontend"]
  Frontend --> FirebaseAuth["Firebase Auth"]
  Frontend --> NodeAPI["Node Express API"]
  NodeAPI --> Admin["Firebase Admin SDK"]
  Admin --> Firestore["Firestore"]
  Admin --> Storage["Firebase Storage"]
  NodeAPI --> MCP["MCP Tool Registry"]
  MCP --> RAG["FastAPI RAG Service"]
  RAG --> Gemini["Gemini LLM + Embeddings"]
  RAG --> FirestoreVectors["Firestore document_chunks vectors"]
```

## Request Flow

### Upload

1. Frontend sends multipart upload to Node API with Firebase ID token.
2. Node verifies token.
3. Node creates Firestore document metadata.
4. Node uploads file to Firebase Storage.
5. Node updates metadata with storage path and download URL.
6. Node returns document metadata.

### Ingest

1. Frontend calls `POST /api/documents/:id/process`.
2. Node verifies document ownership.
3. Node downloads or reads file bytes from Firebase Storage.
4. Node forwards file content and metadata to RAG `/rag/ingest`.
5. RAG extracts text, chunks, embeds, and stores vectors in Firestore.
6. Node updates Firestore status and vector collection ID.

### Review and Chat

1. Frontend calls summary, review, or chat endpoint.
2. Node verifies ownership and invokes MCP tool handler.
3. Handler calls RAG service.
4. RAG retrieves chunks and calls Gemini.
5. Node persists review or conversation artifacts.
6. Frontend renders grounded output with sources.

## MCP Tool Registry

The backend exposes document operations internally as tools:

- `document.upload`
- `document.extract_text`
- `document.ingest`
- `document.summarize`
- `document.review`
- `document.ask_question`
- `document.compare_versions`
- `document.generate_report`

Each tool defines:

- `name`
- `description`
- `inputSchema`
- `outputSchema`
- `handler`

The registry keeps controller code thin and allows future agent-style orchestration.

## Security Model

- Frontend authenticates with Firebase.
- Backend accepts only verified Firebase ID tokens.
- Firestore reads and writes go through backend for document operations.
- Every document operation checks `userId === decoded.uid`.
- Secrets live in service `.env` files.
- Gemini API key is used only by Python service.

## Storage Model

- Original files: Firebase Storage.
- Metadata, reviews, conversations: Firestore.
- Embeddings and parsed chunks: Firestore collection `document_chunks`.

## Limitations

- Firestore vector search requires a vector index for efficient KNN queries.
- Scanned PDFs require OCR, which is not included in MVP.
- Generated reviews are AI assistance only and must include disclaimers.
