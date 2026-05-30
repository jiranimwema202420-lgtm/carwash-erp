export type DateFilterRange = "today" | "7days" | "30days" | "all";

/**
 * Helper to check if a specific ISO Date string falls inside the chosen DatePreset preset bounds.
 */
export function isDateInRange(dateStr: string, range: DateFilterRange): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (range) {
    case "today":
      return date >= startOfToday;
    case "7days":
      const sevenDaysAgo = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
      return date >= sevenDaysAgo;
    case "30days":
      const thirtyDaysAgo = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);
      return date >= thirtyDaysAgo;
    case "all":
    default:
      return true;
  }
}

/**
 * Client-side utility that compiles an array of objects into a standardized CSV string.
 * Sanitizes entries to handle commas and quotation boundaries cleanly.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function compileCSVBlob(data: Record<string, any>[], fields: string[]): string {
  if (data.length === 0) return "";

  const headerRow = fields.map((f) => `"${f.toUpperCase()}"`).join(",");
  const rows = data.map((row) => {
    return fields
      .map((field) => {
        const val = row[field];
        if (val === undefined || val === null) return '""';
        const cleaned = String(val).replace(/"/g, '""'); // Escape inner quotes
        return `"${cleaned}"`;
      })
      .join(",");
  });

  return [headerRow, ...rows].join("\n");
}
