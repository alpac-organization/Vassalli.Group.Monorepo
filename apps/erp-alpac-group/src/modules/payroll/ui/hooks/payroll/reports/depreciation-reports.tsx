import { DepreciationHistoryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/depreciation-history-pdf-document";
import { DepreciationMonthPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/depreciation-month-pdf-document";
import {
  exportDepreciationHistoryExcel,
  exportDepreciationMonthExcel,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/excel/export-depreciation-excel";
import {
  buildFilterLines,
  buildPdfMeta,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/utils/depreciation-report.utils";
import { getCompanyLogoUrl } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type {
  PayrollReportContext,
  ReportDefinition,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";

type PayrollPeriod = { year: number; month: number };

const resolvePayrollPeriod = (startDate?: string): PayrollPeriod | null => {
  const match = /^(\d{4})-(\d{2})/.exec(startDate ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? { year, month } : null;
};

const PERIOD_UNAVAILABLE_MESSAGE =
  "No se pudo determinar el mes de la nómina para generar el reporte de depreciación.";

const baseRequest = {
  payroll_id: undefined,
  payroll_type: undefined,
  job_position_id: undefined,
} as const;

const filterLinesOf = (ctx: PayrollReportContext) =>
  buildFilterLines([
    ["Cédula", ctx.filters.identification_number],
    ["Nombre", ctx.filters.full_name],
  ]);

export const depreciationReport: ReportDefinition = async (ctx, run) => {
  const period = resolvePayrollPeriod(ctx.startDate);
  if (!period) {
    ctx.onError(PERIOD_UNAVAILABLE_MESSAGE);
    return;
  }

  await run({
    requiresPayroll: false,
    request: {
      ...baseRequest,
      report_type: "Depreciations",
      year: period.year,
      month: period.month,
    },
    select: (response) => response.depreciation_month,
    isEmpty: (report) => report.items.length === 0,
    emptyMessage:
      "No hay colaboradores con depreciación para el mes y filtros de esta nómina.",
    errorMessage: "Ocurrió un error al generar el reporte de depreciación.",
    render: async (report) => {
      const filterLines = filterLinesOf(ctx);
      if (!ctx.isPdf) {
        await exportDepreciationMonthExcel({
          report,
          branchName: ctx.branchName,
          filterLines,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(
        <DepreciationMonthPdfDocument
          {...buildPdfMeta(ctx.companyName ?? "", getCompanyLogoUrl(), filterLines)}
          report={report}
          branchName={ctx.branchName}
        />,
      );
    },
  });
};

export const depreciationHistoryReport: ReportDefinition = async (ctx, run) => {
  const period = resolvePayrollPeriod(ctx.startDate);
  if (!period) {
    ctx.onError(PERIOD_UNAVAILABLE_MESSAGE);
    return;
  }

  await run({
    requiresPayroll: false,
    request: {
      ...baseRequest,
      report_type: "DepreciationHistory",
      year: period.year,
    },
    select: (response) => response.depreciation_history,
    isEmpty: (months) => months.length === 0,
    emptyMessage: `No hay historial de depreciación en ${period.year} para los filtros de esta nómina.`,
    errorMessage: "Ocurrió un error al generar el historial de depreciación.",
    render: async (months) => {
      const filterLines = filterLinesOf(ctx);
      if (!ctx.isPdf) {
        await exportDepreciationHistoryExcel({
          months,
          year: period.year,
          branchName: ctx.branchName,
          filterLines,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(
        <DepreciationHistoryPdfDocument
          {...buildPdfMeta(ctx.companyName ?? "", getCompanyLogoUrl(), filterLines)}
          months={months}
          year={period.year}
          branchName={ctx.branchName}
        />,
      );
    },
  });
};
