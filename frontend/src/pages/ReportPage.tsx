import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getReport } from "../services/api";

export function ReportPage() {
  const { id = "" } = useParams();
  const [report, setReport] = useState("");

  useEffect(() => {
    void getReport(id).then(setReport);
  }, [id]);

  function downloadReport() {
    const blob = new Blob([report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `document-review-${id}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="workspace-section">
      <div className="section-actions">
        <button className="primary-button" onClick={downloadReport} disabled={!report}><Download size={18} />Download</button>
      </div>
      <pre className="report-preview glass-card">{report || "Generating report preview..."}</pre>
    </section>
  );
}

