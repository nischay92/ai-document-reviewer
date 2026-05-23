import { ArrowLeft, FileText, Send, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { askDocument, getDocument } from "../services/api";
import { ChatMessage, DocumentRecord } from "../types";

export function ChatPage() {
  const { id = "" } = useParams();
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Ask a question about this document. I will answer from retrieved context where possible." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void getDocument(id).then(setDocument).catch(() => setDocument(null));
  }, [id]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    const question = input.trim();
    setInput("");
    setMessages(current => [...current, { role: "user", content: question }]);
    setLoading(true);
    try {
      const response = await askDocument(id, question);
      setMessages(current => [...current, { role: "assistant", content: response.answer, sources: response.sources as ChatMessage["sources"] }]);
    } catch (err) {
      setMessages(current => [...current, { role: "assistant", content: err instanceof Error ? err.message : "Chat failed." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="workspace-section chat-layout">
      <div className="chat-header glass-card">
        <Link className="ghost-button" to={`/documents/${id}`}><ArrowLeft size={18} />Back to review</Link>
        <div>
          <p className="eyebrow">Document chat</p>
          <h2>{document?.fileName ?? "Ask this document"}</h2>
        </div>
        <span><FileText size={17} /> Source grounded</span>
      </div>
      <div className="chat-window glass-card">
        {messages.map((message, index) => (
          <div className={`chat-message chat-${message.role}`} key={`${message.role}-${index}`}>
            <p>{message.content}</p>
            {message.sources?.length ? <small>{message.sources.length} source chunk(s)</small> : null}
          </div>
        ))}
        {loading && <div className="chat-message chat-assistant"><p>Thinking...</p></div>}
      </div>
      <form className="chat-input" onSubmit={handleSubmit}>
        <Sparkles size={18} />
        <input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask about this document..." />
        <button className="primary-button" type="submit"><Send size={18} /></button>
      </form>
    </section>
  );
}
