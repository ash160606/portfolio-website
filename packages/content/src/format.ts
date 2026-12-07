const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parse(value: string): { year: string; month: string } {
  const [year = "", month = ""] = value.split("-");
  return { year, month: months[Number(month) - 1] ?? month };
}

/**
 * Formats a `YYYY-MM` range for display. The only place dates are formatted.
 *
 *   ("2024-09", null)      → "Sep 2024 – Present"
 *   ("2025-06", "2025-06") → "Jun 2025"
 *   ("2025-03", "2025-04") → "Mar – Apr 2025"
 *   ("2025-09", "2026-04") → "Sep 2025 – Apr 2026"
 */
export function formatRange(start: string, end: string | null): string {
  const s = parse(start);
  if (end === null) return `${s.month} ${s.year} – Present`;
  if (end === start) return `${s.month} ${s.year}`;
  const e = parse(end);
  if (s.year === e.year) return `${s.month} – ${e.month} ${e.year}`;
  return `${s.month} ${s.year} – ${e.month} ${e.year}`;
}
