# Database Schema

## Collection: `users`

```ts
type UserDocument = {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: Timestamp;
};
```

## Collection: `documents`

```ts
type DocumentRecord = {
  id: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  status: "uploaded" | "processing" | "reviewed" | "error";
  vectorCollectionId?: string;
  errorMessage?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Indexes:

- `documents.userId ASC, documents.createdAt DESC`
- `documents.userId ASC, documents.status ASC`

## Collection: `conversations`

```ts
type ConversationRecord = {
  id: string;
  documentId: string;
  userId: string;
  messages: ConversationMessage[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
  createdAt: Timestamp;
};
```

Indexes:

- `conversations.userId ASC, conversations.documentId ASC`
- `conversations.userId ASC, conversations.updatedAt DESC`

## Collection: `reviews`

```ts
type ReviewRecord = {
  id: string;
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
  createdAt: Timestamp;
};
```

Indexes:

- `reviews.userId ASC, reviews.documentId ASC`
- `reviews.userId ASC, reviews.createdAt DESC`

## Shared Types

```ts
type SourceChunk = {
  chunkId?: string;
  text: string;
  score?: number;
  page?: number;
  metadata?: Record<string, unknown>;
};
```

## Collection: `document_chunks`

```ts
type DocumentChunkRecord = {
  collection_id: string;
  document_id: string;
  user_id: string;
  text: string;
  metadata: {
    document_id: string;
    user_id: string;
    file_name: string;
    chunk_index: number;
  };
  embedding: Vector;
  embedding_dimensions: number;
  created_at: Timestamp;
};
```

Vector index:

- Collection group: `document_chunks`
- Filter field: `collection_id ASC`
- Vector field: `embedding`
- Dimension: `384` when `EMBEDDING_PROVIDER=local`

## Status Semantics

- `uploaded`: File exists in Firebase Storage, not indexed yet.
- `processing`: Backend has started ingestion.
- `reviewed`: Ingestion completed and document is available for AI workflows.
- `error`: Upload or indexing failed; see `errorMessage`.
