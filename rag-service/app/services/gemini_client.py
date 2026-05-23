import hashlib
import json
import re
from typing import Any

import google.generativeai as genai
from google import genai as google_genai

from app.services.config import settings


class GeminiClient:
    def __init__(self) -> None:
        if settings.google_api_key:
            genai.configure(api_key=settings.google_api_key)
        self.model = genai.GenerativeModel(settings.gemini_chat_model)
        self.new_client = google_genai.Client(api_key=settings.google_api_key) if settings.google_api_key else None

    def embed(self, texts: list[str]) -> list[list[float]]:
        embeddings: list[list[float]] = []
        for text in texts:
            embeddings.append(self._embed_one(text, "RETRIEVAL_DOCUMENT"))
        return embeddings

    def embed_query(self, text: str) -> list[float]:
        return self._embed_one(text, "RETRIEVAL_QUERY")

    def _embed_one(self, text: str, task_type: str) -> list[float]:
        if settings.embedding_provider == "local":
            return self._local_embedding(text)
        try:
            result = genai.embed_content(
                model=f"models/{settings.gemini_embedding_model}",
                content=text,
                task_type=task_type.lower(),
            )
            return result["embedding"]
        except Exception:
            if not self.new_client:
                return self._local_embedding(text)
            try:
                result = self.new_client.models.embed_content(
                    model=settings.gemini_embedding_model,
                    contents=text,
                    config={"task_type": task_type},
                )
                return result.embeddings[0].values
            except Exception:
                return self._local_embedding(text)
        except Exception:
            return self._local_embedding(text)

    def _local_embedding(self, text: str, dimensions: int = 384) -> list[float]:
        vector = [0.0] * dimensions
        words = re.findall(r"[a-zA-Z0-9]+", text.lower())
        for word in words:
            digest = hashlib.sha256(word.encode("utf-8")).digest()
            index = int.from_bytes(digest[:4], "big") % dimensions
            vector[index] += 1.0
        norm = sum(value * value for value in vector) ** 0.5 or 1.0
        return [value / norm for value in vector]

    def generate(self, prompt: str) -> str:
        try:
            response = self.model.generate_content(
                prompt,
                generation_config={"max_output_tokens": settings.gemini_max_output_tokens},
            )
            return response.text or ""
        except Exception as exc:
            return (
                "Gemini generation is currently unavailable, so this local test response is based on retrieved "
                f"context only. Provider error: {exc}"
            )

    def generate_json(self, prompt: str, fallback: dict[str, Any]) -> dict[str, Any]:
        try:
            text = self.generate(prompt)
        except Exception:
            return fallback
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            match = re.search(r"\{.*\}", text, flags=re.DOTALL)
            if match:
                try:
                    return json.loads(match.group(0))
                except json.JSONDecodeError:
                    pass
        return fallback


gemini_client = GeminiClient()
