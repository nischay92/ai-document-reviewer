import base64
import io

from docx import Document
from pypdf import PdfReader


class DocumentParser:
    def parse_base64(self, content_base64: str, file_type: str, file_name: str) -> str:
        data = base64.b64decode(content_base64)
        if file_type == "application/pdf" or file_name.lower().endswith(".pdf"):
            return self._parse_pdf(data)
        if (
            file_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            or file_name.lower().endswith(".docx")
        ):
            return self._parse_docx(data)
        if file_type == "text/plain" or file_name.lower().endswith(".txt"):
            return data.decode("utf-8", errors="ignore")
        raise ValueError("Unsupported file type")

    def _parse_pdf(self, data: bytes) -> str:
        reader = PdfReader(io.BytesIO(data))
        pages = []
        for index, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            pages.append(f"[Page {index}]\n{text}")
        return "\n\n".join(pages)

    def _parse_docx(self, data: bytes) -> str:
        document = Document(io.BytesIO(data))
        paragraphs = [paragraph.text for paragraph in document.paragraphs if paragraph.text.strip()]
        table_text = []
        for table in document.tables:
            for row in table.rows:
                table_text.append(" | ".join(cell.text.strip() for cell in row.cells))
        return "\n".join(paragraphs + table_text)


document_parser = DocumentParser()

