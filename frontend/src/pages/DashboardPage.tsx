import { AlertTriangle, CheckCircle2, Clock3, FilePlus2, Files, RefreshCw, Search, SearchCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { StatusBadge } from "../components/StatusBadge";
import { compareDocuments, listDocuments } from "../services/api";
import { CompareResult, DocumentRecord } from "../types";

export function DashboardPage({ view = "dashboard" }: { view?: "dashboard" | "documents" }) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [comparison, setComparison] = useState<CompareResult | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadDocuments() {
    setLoading(true);
    try {
      setDocuments(await listDocuments());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load documents");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDocuments();
  }, []);

  const stats = useMemo(() => ({
    total: documents.length,
    processing: documents.filter(doc => doc.status === "processing").length,
    reviewed: documents.filter(doc => doc.status === "reviewed").length,
    errors: documents.filter(doc => doc.status === "error").length
  }), [documents]);

  async function handleCompare() {
    if (!compareA || !compareB || compareA === compareB) return;
    setComparison(await compareDocuments(compareA, compareB));
  }

  const filteredDocuments = useMemo(() => documents.filter(document => {
    const matchesQuery = document.fileName.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "all" || document.status === statusFilter;
    return matchesQuery && matchesStatus;
  }), [documents, query, statusFilter]);

  if (view === "documents") {
    return (
      <section className="workspace-section documents-view">
        <div className="library-hero glass-card">
          <div>
            <p className="eyebrow">Document library</p>
            <h2>Search, inspect, and reopen every indexed file.</h2>
            <p>Use this library as the operational record for uploads, processing status, and review entry points.</p>
          </div>
          <Link className="primary-button" to="/upload"><FilePlus2 size={18} />New upload</Link>
        </div>
        <div className="library-toolbar glass-card">
          <label className="search-box">
            <Search size={18} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search documents..." />
          </label>
          <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="uploaded">Uploaded</option>
            <option value="processing">Processing</option>
            <option value="reviewed">Reviewed</option>
            <option value="error">Error</option>
          </select>
          <button className="ghost-button" onClick={loadDocuments}><RefreshCw size={18} />Refresh</button>
        </div>
        <div className="document-table glass-card">
          <div className="document-row document-row-head">
            <span>File</span>
            <span>Status</span>
            <span>Size</span>
            <span>Updated</span>
          </div>
          {loading ? <p>Loading documents...</p> : filteredDocuments.map(document => (
            <Link className="document-row" key={document.id} to={`/documents/${document.id}`}>
              <strong>{document.fileName}</strong>
              <StatusBadge status={document.status} />
              <span>{Math.round(document.fileSize / 1024)} KB</span>
              <span>{new Date(document.updatedAt).toLocaleDateString()}</span>
            </Link>
          ))}
          {!loading && !filteredDocuments.length && <p>No documents match this view.</p>}
        </div>
      </section>
    );
  }

  return (
    <section className="workspace-section">
      <div className="dashboard-hero glass-card">
        <div>
          <p className="eyebrow">Review command center</p>
          <h2>Ground reviews, chats, and reports in source-backed context.</h2>
          <p>
            Upload files, index them into retrieval collections, run structured reviews, and keep every answer traceable to the original document.
          </p>
        </div>
        <div className="hero-workflow" aria-hidden="true">
          <span>Upload</span>
          <span>Index</span>
          <span>Review</span>
        </div>
      </div>

      <div className="section-actions dashboard-actions">
        <Link className="primary-button" to="/upload"><FilePlus2 size={18} />Upload document</Link>
        <button className="ghost-button" onClick={loadDocuments}><RefreshCw size={18} />Refresh</button>
      </div>
      <div className="stats-grid">
        <div className="glass-card stat-card"><Files size={18} /><span>Total</span><strong>{stats.total}</strong></div>
        <div className="glass-card stat-card"><Clock3 size={18} /><span>Processing</span><strong>{stats.processing}</strong></div>
        <div className="glass-card stat-card"><CheckCircle2 size={18} /><span>Reviewed</span><strong>{stats.reviewed}</strong></div>
        <div className="glass-card stat-card"><AlertTriangle size={18} /><span>Errors</span><strong>{stats.errors}</strong></div>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="compare-panel glass-card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Version intelligence</p>
            <h2>Compare versions</h2>
          </div>
          <SearchCheck size={22} />
        </div>
        <div className="compare-controls">
          <label>
            Base
            <select value={compareA} onChange={event => setCompareA(event.target.value)}>
              <option value="">Choose document</option>
              {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.fileName}</option>)}
            </select>
          </label>
          <label>
            Compare with
            <select value={compareB} onChange={event => setCompareB(event.target.value)}>
              <option value="">Choose document</option>
              {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.fileName}</option>)}
            </select>
          </label>
          <button className="primary-button" onClick={handleCompare}>Compare</button>
        </div>
        {comparison && (
          <div className="comparison-result">
            <p>{comparison.summary}</p>
            <strong>Changes</strong>
            <ul>{comparison.changes.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        )}
      </div>
      <div className="library-heading">
        <div>
          <p className="eyebrow">Recent files</p>
          <h2>Latest documents</h2>
        </div>
        <Link className="ghost-button" to="/documents">View library</Link>
      </div>
      <div className="document-grid">
        {loading ? <p>Loading documents...</p> : documents.slice(0, 4).map(document => (
          <Link className="document-card glass-card" key={document.id} to={`/documents/${document.id}`}>
            <div>
              <h3>{document.fileName}</h3>
              <p>{Math.round(document.fileSize / 1024)} KB</p>
            </div>
            <StatusBadge status={document.status} />
          </Link>
        ))}
      </div>
    </section>
  );
}
