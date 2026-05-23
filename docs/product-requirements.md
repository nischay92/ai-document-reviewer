# AI Document Reviewer Product Requirements

## Product Summary

AI Document Reviewer is a secure SaaS-style platform for uploading documents, indexing them with Gemini embeddings, and using grounded RAG workflows to summarize, review, compare, and chat with document content.

The MVP supports PDF, DOCX, and TXT files, stores originals in Firebase Storage, stores metadata, review artifacts, parsed chunks, and embeddings in Firestore, and uses a Python FastAPI RAG service.

## Goals

- Let authenticated users upload and manage private documents.
- Extract and index document text for semantic retrieval.
- Provide grounded summaries, review findings, risk detection, and suggested improvements.
- Support contextual multi-turn chat per document.
- Compare two document versions and generate downloadable reports.
- Expose document operations through an MCP-style tool registry in the Node backend.

## Non-Goals

- Replacing professional legal, medical, financial, or compliance review.
- Multi-tenant enterprise administration.
- Enterprise-scale vector infrastructure beyond Firestore vector search.
- Real-time collaborative editing.
- Payment and billing.

## Personas

- Founder or operator reviewing vendor agreements, proposals, and policy documents.
- Legal operations user triaging contracts before counsel review.
- Analyst comparing policy drafts and extracting issues.
- Consultant creating structured review reports for clients.

## Core User Stories

- As a user, I can sign up and sign in with email and password.
- As a user, I can upload PDF, DOCX, or TXT files.
- As a user, I can see processing status for each document.
- As a user, I can summarize a document.
- As a user, I can run a structured AI review.
- As a user, I can ask contextual questions about a document.
- As a user, I can compare two uploaded document versions.
- As a user, I can download or view a generated review report.
- As a user, I can view past chat history per document.

## Functional Requirements

### Authentication

- Firebase Email/Password authentication.
- Protected dashboard and document routes.
- ID token sent from frontend to backend as `Authorization: Bearer <token>`.
- Backend verifies tokens using Firebase Admin SDK.

### Document Upload

- Accept PDF, DOCX, and TXT.
- Enforce file type and size validation in frontend and backend.
- Store original file in Firebase Storage under `documents/{userId}/{documentId}/{fileName}`.
- Create Firestore metadata record with status `uploaded`.
- Trigger processing manually from document pages or automatically after upload.

### Processing and Indexing

- Backend calls Python RAG service `/rag/ingest`.
- RAG service extracts text, chunks with overlap, generates embeddings, and stores vectors in Firestore.
- Document status transitions: `uploaded` -> `processing` -> `reviewed` or `error`.

### Summarization

- Retrieve relevant representative chunks.
- Generate concise document summary using Gemini.
- Return source chunks where possible.

### Review

- Generate structured JSON response:

```json
{
  "summary": "",
  "key_points": [],
  "risks": [],
  "missing_sections": [],
  "unclear_language": [],
  "suggested_improvements": [],
  "important_clauses": [],
  "confidence_score": 0,
  "disclaimer": ""
}
```

### Chat

- User asks questions per document.
- Backend persists user and assistant messages in Firestore conversations.
- RAG service retrieves top-k chunks and answers only from grounded context.
- If the answer is not present, the assistant states that the document does not provide enough information.

### Compare Versions

- User selects two document IDs.
- Backend fetches metadata and calls RAG comparison endpoint.
- RAG service compares extracted/indexed content and returns added, removed, changed, and risk-relevant differences.

### Reports

- Generate a structured review report using stored review data.
- MVP returns Markdown text through API for frontend download.
- Future versions may generate PDF or DOCX reports.

## Quality Requirements

- No hardcoded secrets.
- Clean modular service boundaries.
- Clear API errors.
- Loading and error states in frontend.
- Firestore status updates for long-running operations.
- RAG answers must include disclaimers for regulated domains.
- Source chunks should be returned when available.

## Success Metrics

- User can upload and review a sample document in under 2 minutes locally.
- Review JSON is valid and renders in the UI.
- Chat answers cite retrieved chunks.
- Version comparison returns meaningful differences.
- All services start with documented commands.

## MVP Risks

- Firebase service account private key formatting in `.env`.
- Gemini model response shape changes.
- Firestore vector index setup and build time.
- Parsing quality for scanned PDFs without OCR.
- Long documents may exceed model context unless retrieval is strict.
