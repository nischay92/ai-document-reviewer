import { DocumentStatus } from "../types";

const labels: Record<DocumentStatus, string> = {
  uploaded: "Uploaded",
  processing: "Processing",
  reviewed: "Reviewed",
  error: "Error"
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  return <span className={`status-badge status-${status}`}>{labels[status]}</span>;
}

