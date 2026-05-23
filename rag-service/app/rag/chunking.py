from dataclasses import dataclass


@dataclass
class Chunk:
    id: str
    text: str
    index: int


def chunk_text(document_id: str, text: str, chunk_size: int = 1200, overlap: int = 180) -> list[Chunk]:
    normalized = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    chunks: list[Chunk] = []
    start = 0
    index = 0

    while start < len(normalized):
        end = min(start + chunk_size, len(normalized))
        chunk = normalized[start:end]
        if chunk.strip():
            chunks.append(Chunk(id=f"{document_id}-chunk-{index}", text=chunk, index=index))
            index += 1
        if end == len(normalized):
            break
        start = max(0, end - overlap)

    return chunks

