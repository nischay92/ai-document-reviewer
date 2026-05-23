import type { NextFunction, Response } from "express";
import { firebaseAdmin } from "../firebase/admin.js";
import { AuthenticatedRequest } from "../types/index.js";

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    return res.status(401).json({ error: "Missing Firebase ID token" });
  }

  try {
    const decoded = await firebaseAdmin.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired Firebase ID token" });
  }
}

