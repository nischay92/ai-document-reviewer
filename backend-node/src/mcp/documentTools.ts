import { z } from "zod";
import {
  appendConversationMessage,
  createDocumentForUpload,
  downloadDocumentBuffer,
  getConversationHistory,
  getLatestReview,
  getUserDocument,
  saveReview,
  updateDocument
} from "../services/documentService.js";
import { ragAsk, ragCompare, ragIngest, ragReport, ragReview, ragSummarize } from "../services/ragService.js";
import { registerTool } from "./toolRegistry.js";

const documentInput = z.object({ userId: z.string(), documentId: z.string() });
const sourceSchema = z.object({
  chunkId: z.string().nullish(),
  text: z.string(),
  score: z.number().nullish(),
  page: z.number().nullish(),
  metadata: z.record(z.unknown()).nullish()
});

const reviewResponseSchema = z.object({
  summary: z.string(),
  key_points: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
  missing_sections: z.array(z.string()).default([]),
  unclear_language: z.array(z.string()).default([]),
  suggested_improvements: z.array(z.string()).default([]),
  important_clauses: z.array(z.string()).default([]),
  confidence_score: z.number(),
  disclaimer: z.string(),
  sources: z.array(sourceSchema).optional()
});

export function registerDocumentTools() {
  registerTool({
    name: "document.upload",
    description: "Upload a document to Firebase Storage and create Firestore metadata.",
    inputSchema: z.object({ userId: z.string(), file: z.any() }),
    outputSchema: z.object({ document: z.any() }),
    handler: async input => {
      const { userId, file } = input as { userId: string; file: Express.Multer.File };
      return { document: await createDocumentForUpload(userId, file) };
    }
  });

  registerTool({
    name: "document.extract_text",
    description: "Request text extraction from the RAG service without indexing.",
    inputSchema: documentInput,
    outputSchema: z.object({ documentId: z.string(), textLength: z.number().optional() }).passthrough(),
    handler: async input => ({ documentId: (input as { documentId: string }).documentId, textLength: 0 })
  });

  registerTool({
    name: "document.ingest",
    description: "Extract, chunk, embed, and index a document in ChromaDB.",
    inputSchema: documentInput,
    outputSchema: z.object({ document: z.any() }),
    handler: async input => {
      const { userId, documentId } = input as { userId: string; documentId: string };
      const document = await getUserDocument(userId, documentId);
      await updateDocument(documentId, { status: "processing" });
      try {
        const buffer = await downloadDocumentBuffer(document);
        const result = await ragIngest({
          document_id: document.id,
          user_id: userId,
          file_name: document.fileName,
          file_type: document.fileType,
          content_base64: buffer.toString("base64")
        });
        const updated = await updateDocument(documentId, {
          status: "reviewed",
          vectorCollectionId: result.collection_id
        });
        return { document: updated };
      } catch (error) {
        await updateDocument(documentId, {
          status: "error",
          errorMessage: error instanceof Error ? error.message : "Processing failed"
        });
        throw error;
      }
    }
  });

  registerTool({
    name: "document.summarize",
    description: "Summarize an indexed document with grounded source chunks.",
    inputSchema: documentInput,
    outputSchema: z.object({ summary: z.string(), sources: z.array(sourceSchema).default([]) }),
    handler: async input => {
      const { userId, documentId } = input as { userId: string; documentId: string };
      const document = await getUserDocument(userId, documentId);
      return ragSummarize({ document_id: documentId, user_id: userId, collection_id: document.vectorCollectionId });
    }
  });

  registerTool({
    name: "document.review",
    description: "Run structured AI document review.",
    inputSchema: documentInput,
    outputSchema: z.object({ review: z.any() }),
    handler: async input => {
      const { userId, documentId } = input as { userId: string; documentId: string };
      const document = await getUserDocument(userId, documentId);
      const rawReview = reviewResponseSchema.parse(
        await ragReview({ document_id: documentId, user_id: userId, collection_id: document.vectorCollectionId })
      );
      const review = await saveReview({
        documentId,
        userId,
        summary: rawReview.summary,
        keyPoints: rawReview.key_points,
        risks: rawReview.risks,
        missingSections: rawReview.missing_sections,
        unclearLanguage: rawReview.unclear_language,
        suggestions: rawReview.suggested_improvements,
        importantClauses: rawReview.important_clauses,
        confidenceScore: rawReview.confidence_score,
        disclaimer: rawReview.disclaimer
      });
      return { review };
    }
  });

  registerTool({
    name: "document.ask_question",
    description: "Ask a contextual question against an indexed document.",
    inputSchema: documentInput.extend({ message: z.string().min(1) }),
    outputSchema: z.object({ answer: z.string(), sources: z.array(sourceSchema).default([]), conversationId: z.string() }),
    handler: async input => {
      const { userId, documentId, message } = input as { userId: string; documentId: string; message: string };
      const document = await getUserDocument(userId, documentId);
      const history = await getConversationHistory(userId, documentId);
      await appendConversationMessage(userId, documentId, { role: "user", content: message });
      const answer = await ragAsk({
        document_id: documentId,
        user_id: userId,
        collection_id: document.vectorCollectionId,
        question: message,
        history
      });
      const conversationId = await appendConversationMessage(userId, documentId, {
        role: "assistant",
        content: answer.answer,
        sources: answer.sources ?? []
      });
      return { ...answer, conversationId };
    }
  });

  registerTool({
    name: "document.compare_versions",
    description: "Compare two indexed document versions.",
    inputSchema: z.object({ userId: z.string(), baseDocumentId: z.string(), comparisonDocumentId: z.string() }),
    outputSchema: z.object({ comparison: z.any() }),
    handler: async input => {
      const { userId, baseDocumentId, comparisonDocumentId } = input as {
        userId: string;
        baseDocumentId: string;
        comparisonDocumentId: string;
      };
      const base = await getUserDocument(userId, baseDocumentId);
      const comparison = await getUserDocument(userId, comparisonDocumentId);
      const result = await ragCompare({
        user_id: userId,
        base_document_id: base.id,
        comparison_document_id: comparison.id,
        base_collection_id: base.vectorCollectionId,
        comparison_collection_id: comparison.vectorCollectionId
      });
      return { comparison: result };
    }
  });

  registerTool({
    name: "document.generate_report",
    description: "Generate a Markdown review report.",
    inputSchema: documentInput,
    outputSchema: z.object({ report: z.string() }),
    handler: async input => {
      const { userId, documentId } = input as { userId: string; documentId: string };
      const document = await getUserDocument(userId, documentId);
      const review = await getLatestReview(userId, documentId);
      return ragReport({ document_id: documentId, user_id: userId, collection_id: document.vectorCollectionId, review });
    }
  });
}
