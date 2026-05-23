from fastapi import APIRouter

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
from app.services.rag_pipeline import rag_pipeline

router = APIRouter(prefix="/rag", tags=["rag"])


@router.post("/ingest", response_model=IngestResponse)
def ingest(request: IngestRequest):
    return rag_pipeline.ingest(request)


@router.post("/summarize", response_model=SummaryResponse)
def summarize(request: DocumentOperationRequest):
    return rag_pipeline.summarize(request)


@router.post("/review", response_model=ReviewResponse)
def review(request: DocumentOperationRequest):
    return rag_pipeline.review(request)


@router.post("/ask", response_model=AskResponse)
def ask(request: AskRequest):
    return rag_pipeline.ask(request)


@router.post("/compare", response_model=CompareResponse)
def compare(request: CompareRequest):
    return rag_pipeline.compare(request)


@router.post("/report", response_model=ReportResponse)
def report(request: ReportRequest):
    return rag_pipeline.report(request)

