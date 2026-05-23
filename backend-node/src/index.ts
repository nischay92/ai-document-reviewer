import "dotenv/config";
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { requireAuth } from "./middleware/auth.js";
import { registerDocumentTools } from "./mcp/documentTools.js";
import { listTools } from "./mcp/toolRegistry.js";
import { documentRoutes } from "./routes/documentRoutes.js";

registerDocumentTools();

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true, service: "backend-node" }));
app.get("/api/tools", requireAuth, (_req, res) => res.json({ tools: listTools() }));
app.use("/api/documents", requireAuth, documentRoutes);

app.use((err: Error & { statusCode?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  console.error(err);
  res.status(statusCode).json({ error: err.message || "Internal server error" });
});

app.listen(port, () => {
  console.log(`Node backend listening on http://localhost:${port}`);
});
