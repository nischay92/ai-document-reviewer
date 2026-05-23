import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    port = int(os.getenv("PORT", "8000"))
    llm_provider = os.getenv("LLM_PROVIDER", "gemini")
    google_api_key = os.getenv("GOOGLE_API_KEY", "")
    gemini_chat_model = os.getenv("GEMINI_CHAT_MODEL", "gemini-2.5-flash-lite")
    gemini_embedding_model = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001")
    embedding_provider = os.getenv("EMBEDDING_PROVIDER", "local")
    gemini_max_output_tokens = int(os.getenv("GEMINI_MAX_OUTPUT_TOKENS", "1024"))
    rag_top_k = int(os.getenv("RAG_TOP_K", "5"))
    vector_db = os.getenv("VECTOR_DB", "firestore")
    chroma_path = os.getenv("CHROMA_PATH", "./chroma_db")
    firebase_project_id = os.getenv("FIREBASE_PROJECT_ID", "")
    firebase_service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "")
    firestore_vector_collection = os.getenv("FIRESTORE_VECTOR_COLLECTION", "document_chunks")


settings = Settings()
