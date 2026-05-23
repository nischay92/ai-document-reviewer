import { randomUUID } from "node:crypto";
import { bucket, db, firebaseAdmin } from "../firebase/admin.js";
import { DocumentRecord, ReviewRecord } from "../types/index.js";

const documents = db.collection("documents");
const reviews = db.collection("reviews");
const conversations = db.collection("conversations");

function now() {
  return new Date().toISOString();
}

function normalizeDoc(snapshot: FirebaseFirestore.DocumentSnapshot): DocumentRecord {
  const data = snapshot.data() as DocumentRecord;
  return { ...data, id: snapshot.id };
}

export async function createDocumentForUpload(userId: string, file: Express.Multer.File): Promise<DocumentRecord> {
  const id = randomUUID();
  const safeName = file.originalname.replace(/[^\w.\-() ]+/g, "_");
  const storagePath = `documents/${userId}/${id}/${safeName}`;
  const fileRef = bucket.file(storagePath);

  await fileRef.save(file.buffer, {
    contentType: file.mimetype,
    resumable: false,
    metadata: { metadata: { userId, documentId: id } }
  });

  const [downloadUrl] = await fileRef.getSignedUrl({
    action: "read",
    expires: "2099-01-01"
  });

  const record: DocumentRecord = {
    id,
    userId,
    fileName: safeName,
    fileType: file.mimetype,
    fileSize: file.size,
    storagePath,
    downloadUrl,
    status: "uploaded",
    createdAt: now(),
    updatedAt: now()
  };

  await documents.doc(id).set(record);
  return record;
}

export async function listUserDocuments(userId: string): Promise<DocumentRecord[]> {
  const snapshot = await documents.where("userId", "==", userId).get();
  return snapshot.docs
    .map(normalizeDoc)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function getUserDocument(userId: string, documentId: string): Promise<DocumentRecord> {
  const snapshot = await documents.doc(documentId).get();
  if (!snapshot.exists) throw Object.assign(new Error("Document not found"), { statusCode: 404 });
  const document = normalizeDoc(snapshot);
  if (document.userId !== userId) throw Object.assign(new Error("Document not found"), { statusCode: 404 });
  return document;
}

export async function updateDocument(documentId: string, patch: Partial<DocumentRecord>) {
  await documents.doc(documentId).update({ ...patch, updatedAt: now() });
  const snapshot = await documents.doc(documentId).get();
  return normalizeDoc(snapshot);
}

export async function downloadDocumentBuffer(document: DocumentRecord) {
  const [buffer] = await bucket.file(document.storagePath).download();
  return buffer;
}

export async function saveReview(review: ReviewRecord) {
  const id = randomUUID();
  const record = { ...review, id, createdAt: now() };
  await reviews.doc(id).set(record);
  return record;
}

export async function getLatestReview(userId: string, documentId: string) {
  const snapshot = await reviews
    .where("userId", "==", userId)
    .where("documentId", "==", documentId)
    .get();
  if (snapshot.empty) return null;
  return snapshot.docs
    .map(doc => doc.data())
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
}

export async function appendConversationMessage(
  userId: string,
  documentId: string,
  message: { role: "user" | "assistant"; content: string; sources?: unknown[] }
) {
  const conversationId = `${userId}_${documentId}`;
  const ref = conversations.doc(conversationId);
  const payload = {
    ...message,
    createdAt: now()
  };

  await ref.set(
    {
      id: conversationId,
      userId,
      documentId,
      messages: firebaseAdmin.firestore.FieldValue.arrayUnion(payload),
      createdAt: now(),
      updatedAt: now()
    },
    { merge: true }
  );

  return conversationId;
}

export async function getConversationHistory(userId: string, documentId: string) {
  const conversationId = `${userId}_${documentId}`;
  const snapshot = await conversations.doc(conversationId).get();
  return snapshot.exists ? (snapshot.data()?.messages ?? []) : [];
}
