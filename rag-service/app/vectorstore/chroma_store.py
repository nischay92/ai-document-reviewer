import hashlib

import chromadb
from chromadb.config import Settings

from app.models.schemas import SourceChunk
from app.services.config import settings


class ChromaStore:
    def __init__(self) -> None:
        self.client = chromadb.PersistentClient(
            path=settings.chroma_path,
            settings=Settings(anonymized_telemetry=False),
        )

    def collection_name(self, user_id: str, document_id: str) -> str:
        digest = hashlib.sha256(f"{user_id}:{document_id}".encode("utf-8")).hexdigest()[:40]
        return f"doc_{digest}"

    def upsert_chunks(self, collection_id: str, chunks: list[dict], embeddings: list[list[float]]) -> None:
        collection = self.client.get_or_create_collection(collection_id)
        collection.upsert(
            ids=[chunk["id"] for chunk in chunks],
            documents=[chunk["text"] for chunk in chunks],
            embeddings=embeddings,
            metadatas=[chunk["metadata"] for chunk in chunks],
        )

    def query(self, collection_id: str, query_embedding: list[float], top_k: int = 6) -> list[SourceChunk]:
        collection = self.client.get_or_create_collection(collection_id)
        result = collection.query(query_embeddings=[query_embedding], n_results=top_k)
        documents = result.get("documents", [[]])[0]
        ids = result.get("ids", [[]])[0]
        distances = result.get("distances", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        sources: list[SourceChunk] = []
        for index, text in enumerate(documents):
            distance = distances[index] if index < len(distances) else None
            score = None if distance is None else max(0.0, 1.0 - float(distance))
            sources.append(
                SourceChunk(
                    chunkId=ids[index] if index < len(ids) else None,
                    text=text,
                    score=score,
                    metadata=metadatas[index] if index < len(metadatas) else None,
                )
            )
        return sources

    def all_text(self, collection_id: str, limit: int = 80) -> str:
        collection = self.client.get_or_create_collection(collection_id)
        result = collection.get(limit=limit, include=["documents"])
        return "\n\n".join(result.get("documents", []))


chroma_store = ChromaStore()
