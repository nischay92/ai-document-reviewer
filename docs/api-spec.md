# API Specification

## Authentication

All Node backend endpoints except health checks require:

```http
Authorization: Bearer <firebase_id_token>
```

## Node.js Backend

Base URL: `http://localhost:5000`

### `GET /health`

Returns API health.

### `POST /api/documents/upload`

Uploads a document.

Request:

- Content-Type: `multipart/form-data`
- Field: `file`

Response:

```json
{
  "document": {
    "id": "docId",
    "userId": "uid",
    "fileName": "contract.pdf",
    "fileType": "application/pdf",
    "fileSize": 12345,
    "storagePath": "documents/uid/docId/contract.pdf",
    "downloadUrl": "https://...",
    "status": "uploaded",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### `GET /api/documents`

Lists current user's documents.

### `GET /api/documents/:id`

Gets one document owned by current user.

### `POST /api/documents/:id/process`

Indexes a document in the RAG service.

### `POST /api/documents/:id/summarize`

Generates document summary.

Response:

```json
{
  "summary": "string",
  "sources": []
}
```

### `POST /api/documents/:id/review`

Generates and stores structured AI review.

Response:

```json
{
  "review": {
    "summary": "",
    "keyPoints": [],
    "risks": [],
    "missingSections": [],
    "unclearLanguage": [],
    "suggestions": [],
    "importantClauses": [],
    "confidenceScore": 0,
    "disclaimer": ""
  }
}
```

### `POST /api/documents/:id/chat`

Request:

```json
{
  "message": "What are the renewal terms?"
}
```

Response:

```json
{
  "answer": "string",
  "sources": [],
  "conversationId": "id"
}
```

### `POST /api/documents/compare`

Request:

```json
{
  "baseDocumentId": "docA",
  "comparisonDocumentId": "docB"
}
```

### `GET /api/documents/:id/report`

Returns generated Markdown report.

## Python RAG Service

Base URL: `http://localhost:8000`

### `GET /health`

Returns RAG service health.

### `POST /rag/ingest`

Request:

```json
{
  "document_id": "docId",
  "user_id": "uid",
  "file_name": "contract.pdf",
  "file_type": "application/pdf",
  "content_base64": "..."
}
```

Response:

```json
{
  "document_id": "docId",
  "collection_id": "uid_docId",
  "chunk_count": 42,
  "text_length": 123456
}
```

### `POST /rag/summarize`

Request:

```json
{
  "document_id": "docId",
  "user_id": "uid",
  "collection_id": "uid_docId"
}
```

### `POST /rag/review`

Returns required review JSON with source chunks.

### `POST /rag/ask`

Request:

```json
{
  "document_id": "docId",
  "user_id": "uid",
  "collection_id": "uid_docId",
  "question": "string",
  "history": []
}
```

### `POST /rag/compare`

Request:

```json
{
  "base_document_id": "docA",
  "comparison_document_id": "docB",
  "user_id": "uid",
  "base_collection_id": "uid_docA",
  "comparison_collection_id": "uid_docB"
}
```

### `POST /rag/report`

Request:

```json
{
  "document_id": "docId",
  "user_id": "uid",
  "collection_id": "uid_docId",
  "review": {}
}
```

