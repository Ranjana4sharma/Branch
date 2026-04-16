/**
 * Browser: multipart upload to /api/upload/file.
 * With ImageKit configured, `path` is the full CDN URL; otherwise a /uploads/... path.
 * @param {File} file
 * @param {string} subfolder — materials | id-photos | certificates | gallery
 * @returns {Promise<{ path: string, mime: string }>}
 */
export async function uploadLocalFile(file, subfolder) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("subfolder", subfolder);
  const res = await fetch("/api/upload/file", {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Upload failed");
  }
  if (!data.path) {
    throw new Error("Invalid upload response");
  }
  return { path: data.path, mime: typeof data.mime === "string" ? data.mime : "" };
}
