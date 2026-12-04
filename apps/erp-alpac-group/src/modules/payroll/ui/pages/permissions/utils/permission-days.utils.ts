import type { PermissionResponse } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/permission-history-response";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcDayNumber(date: string): number | null {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

export function getRequestedDays(
  item: Pick<PermissionResponse, "requested_days" | "start_date" | "end_date">,
): number {
  if (typeof item.requested_days === "number") return item.requested_days;
  if (!item.start_date || !item.end_date) return 0;

  const start = toUtcDayNumber(item.start_date);
  const end = toUtcDayNumber(item.end_date);
  if (start === null || end === null || end < start) return 0;

  return end - start + 1;
}
