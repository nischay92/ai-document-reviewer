from typing import Any, Literal

from pydantic import BaseModel, Field


class SourceChunk(BaseModel):
    chunkId: str | None = None
    text: str
    score: float | None = None
    page: int | None = None
    metadata: dict[str, Any] | None = None


class IngestRequest(BaseModel):
    document_id: str
    user_id: str
    file_name: str
    file_type: str
    content_base64: str


class IngestResponse(BaseModel):
    document_id: str
    collection_id: str
    chunk_count: int
    text_length: int


class DocumentOperationRequest(BaseModel):
    document_id: str
    user_id: str
    collection_id: str | None = None


class SummaryResponse(BaseModel):
    summary: str
    sources: list[SourceChunk] = Field(default_factory=list)


class ReviewResponse(BaseModel):
    summary: str
    key_points: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    missing_sections: list[str] = Field(default_factory=list)
    unclear_language: list[str] = Field(default_factory=list)
    suggested_improvements: list[str] = Field(default_factory=list)
    important_clauses: list[str] = Field(default_factory=list)
    confidence_score: int = 0
    disclaimer: str
    sources: list[SourceChunk] = Field(default_factory=list)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    sources: list[SourceChunk] | None = None
    createdAt: str | None = None


class AskRequest(DocumentOperationRequest):
    question: str
    history: list[ChatMessage] = Field(default_factory=list)


class AskResponse(BaseModel):
    answer: str
    sources: list[SourceChunk] = Field(default_factory=list)


class CompareRequest(BaseModel):
    user_id: str
    base_document_id: str
    comparison_document_id: str
    base_collection_id: str | None = None
    comparison_collection_id: str | None = None


class CompareResponse(BaseModel):
    summary: str
    additions: list[str] = Field(default_factory=list)
    removals: list[str] = Field(default_factory=list)
    changes: list[str] = Field(default_factory=list)
    riskChanges: list[str] = Field(default_factory=list)
    sources: list[SourceChunk] = Field(default_factory=list)


class ReportRequest(DocumentOperationRequest):
    review: dict[str, Any] | None = None


class ReportResponse(BaseModel):
    report: str

