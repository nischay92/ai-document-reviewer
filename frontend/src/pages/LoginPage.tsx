import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { FileSearch, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";

export function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) await updateProfile(credential.user, { displayName });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <Link className="back-link" to="/">AI Document Reviewer</Link>
      <div className="auth-stage">
        <section className="auth-brand-panel">
          <p className="eyebrow">Grounded review workspace</p>
          <h1>Turn dense documents into clear decisions.</h1>
          <p className="auth-brand-copy">
            Upload contracts, policies, resumes, and drafts. Review the important points,
            ask questions, compare versions, and keep every answer tied to document context.
          </p>
          <div className="auth-metric-row">
            <span><FileSearch size={18} /> Review</span>
            <span><MessageSquareText size={18} /> Chat</span>
            <span><ShieldCheck size={18} /> Trace</span>
          </div>
          <div className="document-orbit glass-card" aria-hidden="true">
            <div className="orbit-header">
              <span className="pulse-dot" />
              <strong>AI review running</strong>
              <Sparkles size={17} />
            </div>
            <div className="doc-preview">
              <div className="doc-line wide" />
              <div className="doc-line" />
              <div className="doc-line short" />
              <div className="finding-chip">Risk found</div>
              <div className="doc-line medium" />
              <div className="source-card">Source chunk matched</div>
            </div>
          </div>
        </section>

        <form className="auth-card glass-card" onSubmit={handleSubmit}>
          <p className="eyebrow">{mode === "login" ? "Welcome back" : "Create workspace"}</p>
          <h1>{mode === "login" ? "Sign in" : "Sign up"}</h1>
          {mode === "signup" && (
          <label>
            Display name
            <input value={displayName} onChange={event => setDisplayName(event.target.value)} placeholder="Jane Doe" />
          </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={event => setEmail(event.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={event => setPassword(event.target.value)} required minLength={6} />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
          <button className="link-button" type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Need an account?" : "Already have an account?"}
          </button>
        </form>
      </div>
    </div>
  );
}
