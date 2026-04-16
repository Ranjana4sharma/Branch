import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { assertSubfolder, saveMultipartFile } from "@/lib/saveMultipartFile";

/**
 * Multipart file upload. Saves to ImageKit when IMAGEKIT_* env vars are set, else public/uploads.
 * POST FormData: file (required), subfolder (materials | id-photos | certificates | gallery)
 */
export const runtime = "nodejs";
export const maxDuration = 120;

function isUploadBlob(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.arrayBuffer === "function" &&
    typeof value.size === "number"
  );
}

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form" }, { status: 400 });
  }

  const file = form.get("file");
  if (!isUploadBlob(file)) {
    return NextResponse.json(
      { error: "file required (multipart field \"file\")" },
      { status: 400 }
    );
  }

  const rawSub = form.get("subfolder");
  let subfolder;
  try {
    subfolder = assertSubfolder(
      typeof rawSub === "string" ? rawSub : "materials"
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Invalid subfolder" },
      { status: 400 }
    );
  }

  try {
    const { path, mime } = await saveMultipartFile(file, subfolder);
    return NextResponse.json({ path, mime });
  } catch (e) {
    console.error("[upload/file]", e);
    return NextResponse.json(
      { error: e?.message || "Upload failed" },
      { status: 400 }
    );
  }
}
