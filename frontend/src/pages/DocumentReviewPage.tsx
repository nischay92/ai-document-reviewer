import { Bot, FileText, MessageSquareText, Play, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { StatusBadge } from "../components/StatusBadge";
import { getDocument, processDocument, reviewDocument, summarizeDocument } from "../services/api";
import { DocumentRecord, Review } from "../types";

export function DocumentReviewPage() {
  const { id = "" } = useParams();
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [summary, setSummary] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  async function loadDocument() {
    setDocument(await getDocument(id));
  }

  useEffect(() => {
    void loadDocument();
  }, [id]);

  async function action(label: string, fn: () => Promise<void>) {
    setLoading(label);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading("");
    }
  }

  if (!document) return <section className="workspace-section">Loading document...</section>;

  return (
    <section className="workspace-section">
      <div className="document-header glass-card">
        <div>
          <p className="eyebrow">Document review</p>
          <h2>{document.fileName}</h2>
        </div>
        <StatusBadge status={document.status} />
      </div>
      <div className="section-actions">
        <button className="primary-button" onClick={() => action("process", async () => setDocument(await processDocument(id)))}>
          <Play size={18} />{loading === "process" ? "Processing..." : "Process"}
        </button>
        <button className="ghost-button" onClick={() => action("summarize", async () => setSummary((await summarizeDocument(id)).summary))}>
          <Sparkles size={18} />{loading === "summarize" ? "Summarizing..." : "Summarize"}
        </button>
        <button className="ghost-button" onClick={() => action("review", async () => setReview(await reviewDocument(id)))}>
          <Bot size={18} />{loading === "review" ? "Reviewing..." : "Run review"}
        </button>
        <Link className="ghost-button" to={`/documents/${id}/chat`}><MessageSquareText size={18} />Chat</Link>
        <Link className="ghost-button" to={`/documents/${id}/report`}><FileText size={18} />Report</Link>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="review-grid">
        <article className="glass-card review-panel">
          <h3>Summary</h3>
          <p>{summary || review?.summary || "Run a summary or review to populate this panel."}</p>
        </article>
        <article className="glass-card review-panel">
          <h3>Confidence</h3>
          <strong className="confidence-score">{review ? `${review.confidenceScore}%` : "Pending"}</strong>
        </article>
        {review && (
          <>
            <FindingList title="Key points" items={review.keyPoints} />
            <FindingList title="Risks" items={review.risks} />
            <FindingList title="Missing sections" items={review.missingSections} />
            <FindingList title="Unclear language" items={review.unclearLanguage} />
            <FindingList title="Suggested improvements" items={review.suggestions} />
            <FindingList title="Important clauses" items={review.importantClauses} />
            <article className="glass-card review-panel wide-panel">
              <h3>Disclaimer</h3>
              <p>{review.disclaimer}</p>
            </article>
          </>
        )}
      </div>
    </section>
  );
}

function FindingList({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="glass-card review-panel">
      <h3>{title}</h3>
      <ul>{items.length ? items.map(item => <li key={item}>{item}</li>) : <li>No findings returned.</li>}</ul>
    </article>
  );
}

