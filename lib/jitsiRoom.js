/** Build a unique Jitsi Meet room URL (no API key required). */
export function buildJitsiRoomUrl(branchId, title = "live") {
  const slug = String(title)
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9\-]/g, "")
    .slice(0, 24)
    .toLowerCase();
  const tail = String(branchId || "x").replace(/\W/g, "").slice(-8);
  const room = `branchlms-${tail}-${slug || "class"}-${Date.now().toString(36)}`;
  return `https://meet.jit.si/${room}`;
}
