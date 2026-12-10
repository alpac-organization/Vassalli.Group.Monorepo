import { formatDate as formatDateFromShared } from "@app/shared/utils/string.utils";
import { formatSpanishDateTime } from "@app/shared/utils/date.utils";

export function formatNumber(value?: number | null) {
   const safeValue = typeof value === "number" && Number.isFinite(value) ? value : 0;
   return new Intl.NumberFormat("es-NI", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(safeValue);
}

export function formatDate(value?: string | null) {
   if (!value) return "—";
   return formatDateFromShared(value) || "—";
}

export function formatGeneratedAt(value?: string | null) {
   if (!value) return "—";
   const [date, time = ""] = value.split("T");
   return formatSpanishDateTime(date, time) || "—";
}
