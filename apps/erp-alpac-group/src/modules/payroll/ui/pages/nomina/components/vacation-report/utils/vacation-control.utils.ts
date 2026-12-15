import type { PermissionType } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/types/permission.types";
import type { ReportPermission } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control.types";
import { PERMISSION_TYPE_LABEL } from "@app/modules/payroll/ui/pages/permissions/constants/permission-filters.constants";
import { getPermissionStatusUiLabel } from "@app/modules/payroll/ui/pages/permissions/constants/vacation-status.constants";
import { formatTimeOrDash } from "@app/modules/payroll/ui/pages/control-vacations/components/control-vacation-details/utils/validate.details-content";
import { formatDate } from "@app/shared/utils/string.utils";

const PERMISSION_TABLE_DASH = "—";

export function formatBalanceValue(value: number | null): string {
  if (value == null) return "—";
  return String(value);
}

export function formatPermissionPeriod(
  startDate: string,
  endDate: string,
): string {
  const start = formatDate(startDate) || "—";
  const end = formatDate(endDate) || "—";
  if (start === "—" && end === "—") return "—";
  if (start === end) return start;
  return `${start} — ${end}`;
}

export function formatPermissionDays(amountDays?: number): string {
  if (amountDays == null) return PERMISSION_TABLE_DASH;
  return `${amountDays} ${amountDays === 1 ? "día" : "días"}`;
}

export function formatPermissionStartTime(
  permission: ReportPermission,
): string {
  if (!permission.is_hourly) return PERMISSION_TABLE_DASH;
  return formatTimeOrDash(permission.start_time);
}

export function formatPermissionEndTime(
  permission: ReportPermission,
): string {
  if (!permission.is_hourly) return PERMISSION_TABLE_DASH;
  return formatTimeOrDash(permission.end_time);
}

export function formatPermissionDaysForTable(
  permission: ReportPermission,
): string {
  if (permission.is_hourly) return PERMISSION_TABLE_DASH;
  return formatPermissionDays(permission.amount_days);
}

export function formatPermissionType(type: PermissionType): string {
  return PERMISSION_TYPE_LABEL[type] ?? type;
}

export function formatPermissionStatus(
  status: ReportPermission["status"],
): string {
  return getPermissionStatusUiLabel(status);
}
