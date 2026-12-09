import type { DatePickerValue } from "@alpac/design-system";
import type { ReportOutputFormat } from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

export interface EquipmentReportFiltersValues {
   from: DatePickerValue | null;
   to: DatePickerValue | null;
   branch_id?: string;
   category_ids?: string[];
   equipment_ids?: string[];
   product_ids?: string[];
   format?: ReportOutputFormat;
}

export type EquipmentReportPdfProps<TReport> = {
   report: TReport;
   logoUrl?: string | null;
};
