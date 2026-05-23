import { CheckCircle2, Cloud, Database, KeyRound, Server, ShieldCheck } from "lucide-react";
import { ReactNode } from "react";

export function SettingsPage() {
  return (
    <section className="workspace-section">
      <div className="settings-hero glass-card">
        <div>
          <p className="eyebrow">Production readiness</p>
          <h2>Configuration, security, and deployment posture.</h2>
          <p>Use this page to verify how the app is connected before shipping to Firebase Hosting and Cloud Run.</p>
        </div>
        <span><ShieldCheck size={18} /> Secrets stay server-side</span>
      </div>

      <div className="settings-grid">
        <SettingsCard icon={<Cloud size={20} />} title="Firebase project" status="Configured">
          Frontend uses Firebase Web config from environment variables. Auth, Storage, and Firestore are enabled for the project.
        </SettingsCard>
        <SettingsCard icon={<Server size={20} />} title="Node API" status="Local">
          Express verifies Firebase ID tokens and writes document metadata, reviews, and conversations through Admin SDK.
        </SettingsCard>
        <SettingsCard icon={<Database size={20} />} title="Firestore vectors" status="Active">
          RAG chunks and embeddings write to `document_chunks`. Create the vector index before production traffic.
        </SettingsCard>
        <SettingsCard icon={<KeyRound size={20} />} title="Gemini" status="Flash-Lite">
          Generation uses `gemini-2.5-flash-lite` with output capped. API key is stored only in the RAG service.
        </SettingsCard>
      </div>

      <div className="settings-checklist glass-card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Launch checklist</p>
            <h2>Before GitHub and production</h2>
          </div>
          <CheckCircle2 size={22} />
        </div>
        <ul>
          <li>Confirm `.env` files and Firebase Admin JSON stay ignored by Git.</li>
          <li>Create Firestore vector index for `document_chunks.embedding` dimension `384`.</li>
          <li>Deploy frontend with Firebase Hosting.</li>
          <li>Deploy Node API and RAG service to Cloud Run with managed service accounts.</li>
          <li>Rotate exposed Gemini testing key before public deployment.</li>
        </ul>
      </div>
    </section>
  );
}

function SettingsCard({ icon, title, status, children }: { icon: ReactNode; title: string; status: string; children: ReactNode }) {
  return (
    <article className="settings-card glass-card">
      <div className="settings-card-top">
        <span>{icon}</span>
        <strong>{status}</strong>
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
    </article>
  );
}
