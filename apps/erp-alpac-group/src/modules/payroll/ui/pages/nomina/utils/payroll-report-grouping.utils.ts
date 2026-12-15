import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import type { PayrollColumnDef } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/payroll-columns";
import { formatCurrency } from "@app/shared/utils/currency.utils";

export type PayrollConceptArea = {
  areaName: string;
  items: PayrollItemResponse[];
};

export const filterAreasByConcept = (
  areas: PayrollConceptArea[],
  getValue: (item: PayrollItemResponse) => number,
): PayrollConceptArea[] =>
  areas
    .map((area) => ({
      areaName: area.areaName,
      items: area.items.filter((item) => getValue(item) > 0),
    }))
    .filter((area) => area.items.length > 0);

export const countAreaItems = (areas: PayrollConceptArea[]): number =>
  areas.reduce((count, area) => count + area.items.length, 0);

export function calcAreaTotals(
  items: PayrollItemResponse[],
  activeColumns: PayrollColumnDef[],
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const col of activeColumns) {
    if (col.getValue) {
      const sum = items.reduce((acc, item) => acc + col.getValue!(item), 0);
      if (
        !(
          col.key === "number_overtime" ||
          col.key === "late_arrivals_in_minutes"
        )
      ) {
        result[col.key] = formatCurrency(sum, "NIO") ?? "—";
      } else {
        switch (col.key) {
          case "number_overtime":
            result[col.key] = `${sum} hrs`;
            break;
          case "late_arrivals_in_minutes":
            result[col.key] = `${sum} min`;
            break;
        }
      }
    } else {
      result[col.key] = "";
    }
  }
  return result;
}

export function calcAreaTotalsRaw(
  items: PayrollItemResponse[],
  activeColumns: PayrollColumnDef[],
): Record<string, number | string> {
  const result: Record<string, number | string> = {};
  for (const col of activeColumns) {
    if (col.getValue) {
      result[col.key] = items.reduce(
        (acc, item) => acc + col.getValue!(item),
        0,
      );
    } else {
      result[col.key] = "";
    }
  }
  return result;
}
