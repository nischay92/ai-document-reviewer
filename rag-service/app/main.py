import logging

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as rag_router

app = FastAPI(title="AI Document Reviewer RAG Service", version="0.1.0")
logger = logging.getLogger("rag-service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True, "service": "rag-service"}


app.include_router(rag_router)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request, exc: Exception):
    logger.exception("Unhandled RAG service error")
    return JSONResponse(status_code=500, content={"detail": str(exc), "type": exc.__class__.__name__})
