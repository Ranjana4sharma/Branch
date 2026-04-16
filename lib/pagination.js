/**
 * Parse limit/skip from URLSearchParams. Caps limit for safety.
 */
export function parsePagination(searchParams, { defaultLimit = 30, maxLimit = 100 } = {}) {
  const rawLimit = Number(searchParams.get("limit"));
  const rawPage = Number(searchParams.get("page"));
  const rawSkip = Number(searchParams.get("skip"));

  let limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : defaultLimit;
  limit = Math.min(limit, maxLimit);

  let skip = 0;
  if (Number.isFinite(rawSkip) && rawSkip >= 0) {
    skip = Math.floor(rawSkip);
  } else if (Number.isFinite(rawPage) && rawPage > 1) {
    skip = (Math.floor(rawPage) - 1) * limit;
  }

  return { limit, skip };
}
