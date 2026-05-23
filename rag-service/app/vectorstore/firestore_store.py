import hashlib
import math
from typing import Any

from google.cloud import firestore
from google.cloud.firestore_v1.base_vector_query import DistanceMeasure
from google.cloud.firestore_v1.base_query import FieldFilter
from google.cloud.firestore_v1.vector import Vector

from app.models.schemas import SourceChunk
from app.services.config import settings


class FirestoreVectorStore:
    def __init__(self) -> None:
        if settings.firebase_service_account_path:
            self.client = firestore.Client.from_service_account_json(
                settings.firebase_service_account_path,
                project=settings.firebase_project_id or None,
            )
        else:
            self.client = firestore.Client(project=settings.firebase_project_id or None)
        self.collection = self.client.collection(settings.firestore_vector_collection)

    def collection_name(self, user_id: str, document_id: str) -> str:
        digest = hashlib.sha256(f"{user_id}:{document_id}".encode("utf-8")).hexdigest()[:40]
        return f"doc_{digest}"

    def upsert_chunks(self, collection_id: str, chunks: list[dict[str, Any]], embeddings: list[list[float]]) -> None:
        self._delete_collection_chunks(collection_id)
        batch = self.client.batch()
        writes = 0
        for chunk, embedding in zip(chunks, embeddings):
            ref = self.collection.document(chunk["id"])
            batch.set(
                ref,
                {
                    "collection_id": collection_id,
                    "document_id": chunk["metadata"].get("document_id"),
                    "user_id": chunk["metadata"].get("user_id"),
                    "text": chunk["text"],
                    "metadata": chunk["metadata"],
                    "embedding": Vector(embedding),
                    "embedding_dimensions": len(embedding),
                    "created_at": firestore.SERVER_TIMESTAMP,
                },
            )
            writes += 1
            if writes == 450:
                batch.commit()
                batch = self.client.batch()
                writes = 0
        if writes:
            batch.commit()

    def query(self, collection_id: str, query_embedding: list[float], top_k: int = 6) -> list[SourceChunk]:
        query = self.collection.where(filter=FieldFilter("collection_id", "==", collection_id))
        try:
            docs = list(
                query.find_nearest(
                    vector_field="embedding",
                    query_vector=Vector(query_embedding),
                    distance_measure=DistanceMeasure.COSINE,
                    limit=top_k,
                    distance_result_field="vector_distance",
                )
                .stream()
            )
            sources = [self._source_from_doc(doc) for doc in docs]
            return sources or self._fallback_query(collection_id, query_embedding, top_k)
        except Exception:
            return self._fallback_query(collection_id, query_embedding, top_k)

    def all_text(self, collection_id: str, limit: int = 80) -> str:
        docs = self.collection.where(filter=FieldFilter("collection_id", "==", collection_id)).limit(limit).stream()
        ordered = sorted((doc.to_dict() or {} for doc in docs), key=lambda data: data.get("metadata", {}).get("chunk_index", 0))
        return "\n\n".join(data.get("text", "") for data in ordered)

    def _source_from_doc(self, doc) -> SourceChunk:
        data = doc.to_dict() or {}
        distance = data.get("vector_distance")
        score = None if distance is None else max(0.0, 1.0 - float(distance))
        return SourceChunk(
            chunkId=doc.id,
            text=data.get("text", ""),
            score=score,
            metadata=data.get("metadata"),
        )

    def _fallback_query(self, collection_id: str, query_embedding: list[float], top_k: int) -> list[SourceChunk]:
        docs = self.collection.where(filter=FieldFilter("collection_id", "==", collection_id)).stream()
        scored: list[tuple[float, str, dict[str, Any]]] = []
        for doc in docs:
            data = doc.to_dict() or {}
            embedding = data.get("embedding")
            values = list(embedding) if embedding is not None else None
            if values is None and hasattr(embedding, "value"):
                values = embedding.value
            if not values:
                continue
            scored.append((self._cosine_similarity(query_embedding, list(values)), doc.id, data))
        scored.sort(key=lambda item: item[0], reverse=True)
        return [
            SourceChunk(chunkId=doc_id, text=data.get("text", ""), score=score, metadata=data.get("metadata"))
            for score, doc_id, data in scored[:top_k]
        ]

    def _delete_collection_chunks(self, collection_id: str) -> None:
        docs = list(self.collection.where(filter=FieldFilter("collection_id", "==", collection_id)).stream())
        batch = self.client.batch()
        writes = 0
        for doc in docs:
            batch.delete(doc.reference)
            writes += 1
            if writes == 450:
                batch.commit()
                batch = self.client.batch()
                writes = 0
        if writes:
            batch.commit()

    def _cosine_similarity(self, a: list[float], b: list[float]) -> float:
        if len(a) != len(b):
            return 0.0
        dot = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a)) or 1.0
        norm_b = math.sqrt(sum(y * y for y in b)) or 1.0
        return dot / (norm_a * norm_b)


firestore_store = FirestoreVectorStore()
