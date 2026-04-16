import crypto from "crypto";

export function issueCertificateId(userId, courseId) {
  const raw = `${userId}:${courseId}:${Date.now()}`;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

export function verifyCertificateHash(certId, record) {
  if (!record || record.certificateId !== certId) return false;
  return true;
}
