from app.models.schemas import (
    AskRequest,
    AskResponse,
    CompareRequest,
    CompareResponse,
    DocumentOperationRequest,
    IngestRequest,
    IngestResponse,
    ReportRequest,
    ReportResponse,
    ReviewResponse,
    SummaryResponse,
)
from app.parsers.document_parser import document_parser
from app.prompts.templates import REVIEW_DISCLAIMER, ask_prompt, compare_prompt, context_block, review_prompt, summary_prompt
from app.rag.chunking import chunk_text
from app.services.config import settings
from app.services.gemini_client import gemini_client
from app.vectorstore.store_factory import vector_store


class RagPipeline:
    def ingest(self, request: IngestRequest) -> IngestResponse:
        text = document_parser.parse_base64(request.content_base64, request.file_type, request.file_name)
        chunks = chunk_text(request.document_id, text)
        collection_id = vector_store.collection_name(request.user_id, request.document_id)
        chunk_payloads = [
            {
                "id": chunk.id,
                "text": chunk.text,
                "metadata": {
                    "document_id": request.document_id,
                    "user_id": request.user_id,
                    "file_name": request.file_name,
                    "chunk_index": chunk.index,
                },
            }
            for chunk in chunks
        ]
        embeddings = gemini_client.embed([chunk.text for chunk in chunks]) if chunks else []
        if chunk_payloads:
            vector_store.upsert_chunks(collection_id, chunk_payloads, embeddings)
        return IngestResponse(
            document_id=request.document_id,
            collection_id=collection_id,
            chunk_count=len(chunks),
            text_length=len(text),
        )

    def summarize(self, request: DocumentOperationRequest) -> SummaryResponse:
        sources = self._retrieve(request.collection_id, "Summarize the document")
        summary = gemini_client.generate(summary_prompt(context_block(sources)))
        return SummaryResponse(summary=summary, sources=sources)

    def review(self, request: DocumentOperationRequest) -> ReviewResponse:
        sources = self._retrieve(request.collection_id, "Review key points, risks, missing sections, unclear language, clauses")
        fallback = {
            "summary": "The document could not be reviewed from the available context.",
            "key_points": [],
            "risks": [],
            "missing_sections": ["Insufficient retrieved context."],
            "unclear_language": [],
            "suggested_improvements": [],
            "important_clauses": [],
            "confidence_score": 0,
            "disclaimer": REVIEW_DISCLAIMER,
        }
        data = gemini_client.generate_json(review_prompt(context_block(sources)), fallback)
        return ReviewResponse(**data, sources=sources)

    def ask(self, request: AskRequest) -> AskResponse:
        sources = self._retrieve(request.collection_id, request.question)
        history = "\n".join(f"{message.role}: {message.content}" for message in request.history[-8:])
        answer = gemini_client.generate(ask_prompt(request.question, context_block(sources), history))
        return AskResponse(answer=answer, sources=sources)

    def compare(self, request: CompareRequest) -> CompareResponse:
        base_collection = request.base_collection_id or vector_store.collection_name(request.user_id, request.base_document_id)
        comparison_collection = request.comparison_collection_id or vector_store.collection_name(
            request.user_id, request.comparison_document_id
        )
        fallback = {
            "summary": "Comparison could not be generated from available indexed content.",
            "additions": [],
            "removals": [],
            "changes": [],
            "riskChanges": [],
        }
        data = gemini_client.generate_json(
            compare_prompt(vector_store.all_text(base_collection), vector_store.all_text(comparison_collection)),
            fallback,
        )
        return CompareResponse(**data)

    def report(self, request: ReportRequest) -> ReportResponse:
        review = request.review or self.review(request).model_dump()
        lines = [
            "# AI Document Review Report",
            "",
            f"Document ID: `{request.document_id}`",
            "",
            "## Summary",
            review.get("summary", ""),
            "",
            "## Key Points",
            *self._list(review.get("keyPoints") or review.get("key_points") or []),
            "",
            "## Risks",
            *self._list(review.get("risks") or []),
            "",
            "## Missing Sections",
            *self._list(review.get("missingSections") or review.get("missing_sections") or []),
            "",
            "## Unclear Language",
            *self._list(review.get("unclearLanguage") or review.get("unclear_language") or []),
            "",
            "## Suggested Improvements",
            *self._list(review.get("suggestions") or review.get("suggested_improvements") or []),
            "",
            "## Important Clauses",
            *self._list(review.get("importantClauses") or review.get("important_clauses") or []),
            "",
            "## Confidence Score",
            str(review.get("confidenceScore") or review.get("confidence_score") or 0),
            "",
            "## Disclaimer",
            review.get("disclaimer", REVIEW_DISCLAIMER),
        ]
        return ReportResponse(report="\n".join(lines))

    def _retrieve(self, collection_id: str | None, query: str):
        if not collection_id:
            raise ValueError("Document has not been indexed yet")
        return vector_store.query(collection_id, gemini_client.embed_query(query), top_k=settings.rag_top_k)

    def _list(self, items: list[str]) -> list[str]:
        return [f"- {item}" for item in items] if items else ["- No findings returned."]


rag_pipeline = RagPipeline()
