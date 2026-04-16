import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import ImageKit from "imagekit";

let imageKitClient = null;

function getImageKitClient() {
  if (process.env.IMAGEKIT_DISABLE === "1") {
    return null;
  }
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim().replace(/\/$/, "");
  if (!publicKey || !privateKey || !urlEndpoint) {
    return null;
  }
  if (!imageKitClient) {
    imageKitClient = new ImageKit({ publicKey, privateKey, urlEndpoint });
  }
  return imageKitClient;
}

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
/** @type {Record<string, string[]>} */
const ALLOWED = {
  materials: [
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  "id-photos": ["image/jpeg", "image/png", "image/webp", "image/gif"],
  certificates: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ],
  gallery: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
    "image/heic",
    "image/heif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/ogg",
  ],
};

const MAX_BYTES = {
  materials: 120 * 1024 * 1024,
  "id-photos": 8 * 1024 * 1024,
  certificates: 25 * 1024 * 1024,
  gallery: 80 * 1024 * 1024,
};

const EXT = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    ".docx",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "video/ogg": ".ogv",
};

/** Map file extension → MIME when the browser sends an empty type (common on Windows). */
const EXT_TO_MIME = Object.freeze({
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
});

const BUCKETS = Object.keys(ALLOWED);

/**
 * @param {File} file
 */
function resolveMime(file) {
  let mime = (file.type || "").toLowerCase().trim();
  if (!mime || mime === "application/octet-stream") {
    const ext = path.extname(file.name || "").slice(0, 12).toLowerCase();
    mime = EXT_TO_MIME[ext] || mime;
  }
  return mime;
}

/**
 * @param {string} raw
 */
export function assertSubfolder(raw) {
  const s = String(raw || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!ALLOWED[s]) {
    throw new Error(
      `Invalid subfolder. Use one of: ${BUCKETS.join(", ")}`
    );
  }
  return s;
}

async function saveToDisk(bucket, name, buf) {
  const dir = path.join(UPLOAD_ROOT, bucket);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${bucket}/${name}`;
}

/**
 * Save browser File from multipart FormData.
 * Tries ImageKit when configured; on failure falls back to public/uploads so uploads still work.
 * @param {File} file
 * @param {string} subfolderKey — must match ALLOWED
 * @returns {Promise<{ path: string, mime: string }>}
 */
export async function saveMultipartFile(file, subfolderKey) {
  const bucket = assertSubfolder(subfolderKey);
  const allowedMime = ALLOWED[bucket];
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("Missing file");
  }
  const mime = resolveMime(file);
  if (!allowedMime.includes(mime)) {
    const hint = file?.name ? ` (“${file.name}”)` : "";
    throw new Error(
      `File type not allowed for ${bucket}${hint}. Detected type: "${mime || "unknown"}".`
    );
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const max = MAX_BYTES[bucket] ?? 10 * 1024 * 1024;
  if (buf.length > max) {
    throw new Error(`File too large (max ${Math.round(max / 1024 / 1024)} MB)`);
  }
  const ext =
    path.extname(file.name || "").slice(0, 12).toLowerCase() ||
    EXT[mime] ||
    ".bin";
  const safeExt = /^\.[a-z0-9.]+$/.test(ext) ? ext : ".bin";
  const name = `${randomUUID()}${safeExt}`;
  const ik = getImageKitClient();
  if (ik) {
    try {
      // No leading "/" — ImageKit often rejects paths like "/lms/..." (invalid folder).
      const folder = `lms/${bucket}`;
      const result = await ik.upload({
        file: buf,
        fileName: name,
        folder,
        useUniqueFileName: false,
      });
      const ep = process.env.IMAGEKIT_URL_ENDPOINT?.trim().replace(/\/$/, "") || "";
      let url =
        typeof result?.url === "string" && result.url.startsWith("http")
          ? result.url
          : null;
      if (!url && ep && result?.filePath) {
        const fp = String(result.filePath).replace(/^\//, "");
        url = `${ep}/${fp}`;
      }
      if (url) {
        return { path: url, mime };
      }
      console.warn("[saveMultipartFile] ImageKit returned no usable URL, using local file");
    } catch (e) {
      const msg = e?.message || e?.help || String(e);
      console.warn("[saveMultipartFile] ImageKit failed, saving locally:", msg);
    }
  }

  const diskPath = await saveToDisk(bucket, name, buf);
  return { path: diskPath, mime };
}
