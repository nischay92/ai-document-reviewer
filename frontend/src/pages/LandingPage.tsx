import { ArrowRight, FileSearch, MessageSquareText, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <strong>AI Document Reviewer</strong>
        <div>
          <Link to="/login">Sign in</Link>
          <Link className="primary-link" to="/login">Get started</Link>
        </div>
      </header>
      <section className="landing-hero">
        <div className="hero-copy">
          <p className="eyebrow">Grounded document intelligence</p>
          <h1>Review documents with AI that cites the source.</h1>
          <p>
            Upload contracts, policies, proposals, and drafts. Summarize, detect risks,
            compare versions, ask questions, and generate structured reports.
          </p>
          <Link className="primary-button" to="/login">
            Start reviewing <ArrowRight size={18} />
          </Link>
        </div>
        <div className="hero-panel">
          <div className="glass-card hero-card">
            <FileSearch />
            <h3>Structured review</h3>
            <p>Key points, risks, missing sections, unclear language, and suggestions.</p>
          </div>
          <div className="glass-card hero-card">
            <MessageSquareText />
            <h3>Document chat</h3>
            <p>Ask contextual questions with source chunks returned where possible.</p>
          </div>
          <div className="glass-card hero-card">
            <ShieldCheck />
            <h3>Private by design</h3>
            <p>Firebase Auth, Firebase Storage, Firestore metadata, and local ChromaDB.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

