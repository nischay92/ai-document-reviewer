from app.services.config import settings


def get_vector_store():
    if settings.vector_db == "firestore":
        from app.vectorstore.firestore_store import firestore_store

        return firestore_store
    from app.vectorstore.chroma_store import chroma_store

    return chroma_store


vector_store = get_vector_store()
