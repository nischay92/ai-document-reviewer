import { FileCheck2, ScanText, ShieldCheck, UploadCloud } from "lucide-react";
import { ChangeEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadDocument } from "../services/api";

const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];

export function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setError("");
    if (selected && !allowedTypes.includes(selected.type)) {
      setError("Choose a PDF, DOCX, or TXT file.");
      setFile(null);
      return;
    }
    setFile(selected);
  }

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const document = await uploadDocument(file);
      navigate(`/documents/${document.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="workspace-section upload-layout">
      <div className="upload-shell">
        <div className="upload-copy">
          <p className="eyebrow">Document intake</p>
          <h2>Drop a file into the review pipeline.</h2>
          <p>
            Originals are stored in Firebase Storage, metadata lives in Firestore, and the RAG service indexes chunks for source-backed review.
          </p>
          <div className="upload-steps">
            <span><FileCheck2 size={17} /> Validate</span>
            <span><ScanText size={17} /> Extract</span>
            <span><ShieldCheck size={17} /> Ground</span>
          </div>
        </div>
        <div className="upload-card glass-card">
          <div className="upload-icon"><UploadCloud size={34} /></div>
          <h2>Upload document</h2>
          <p>PDF, DOCX, and TXT files are supported.</p>
          <label className="drop-zone">
            <UploadCloud size={24} />
            <span>{file ? file.name : "Choose a file to review"}</span>
            <small>{file ? `${Math.round(file.size / 1024)} KB selected` : "Max local test size: 25 MB"}</small>
            <input type="file" accept=".pdf,.docx,.txt" onChange={handleFile} />
          </label>
          {file && <p className="file-summary">{file.name} · {Math.round(file.size / 1024)} KB</p>}
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button" disabled={!file || loading} onClick={handleUpload}>
            {loading ? "Uploading..." : "Upload and open"}
          </button>
        </div>
      </div>
    </section>
  );
}
