import { exportInssReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/excel/export-inss-report-excel";
import { InssReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/inss-report-pdf-document";
import { resolveInssReportPeriodDates } from "@app/modules/payroll/ui/pages/nomina/components/inss-report-pdf/utils/inss-report.utils";
import { exportIrReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/ir-report-pdf/excel/export-ir-report-excel";
import { IrReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/ir-report-pdf/ir-report-pdf-document";
import { exportMonthlyRetentionReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/monthly-retention-report/excel/export-monthly-retention-report-excel";
import { exportSubsidiesReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/subsidies-report-pdf/excel/export-subsidies-report-excel";
import { SubsidiesReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/subsidies-report-pdf/subsidies-report-pdf-document";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";
import { getCompanyLogoUrl } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";

const inssReport =
  (isFortnightly: boolean): ReportDefinition =>
  (ctx, run) =>
    run({
      request: {
        report_type: isFortnightly ? "InssFortnightly" : "InssMonthly",
      },
      select: (response) => response.inss_information,
      isEmpty: (rows) => rows.length === 0,
      emptyMessage: "No hay datos para generar el reporte INSS.",
      errorMessage: "Ocurrió un error al generar el reporte INSS.",
      render: async (data) => {
        const { start, end } = resolveInssReportPeriodDates(
          ctx.startDate,
          ctx.endDate,
          isFortnightly,
        );
        const params = {
          data,
          branchName: ctx.branch,
          startDate: start,
          endDate: end,
          isFortnightly,
        };
        if (!ctx.isPdf) {
          await exportInssReportExcel({
            ...params,
            logoUrl: getCompanyLogoUrl(),
          });
          return;
        }
        await openPdfDocument(<InssReportPdfDocument {...params} />);
      },
    });

const irReport =
  (isFortnightly: boolean): ReportDefinition =>
  (ctx, run) =>
    run({
      request: { report_type: "IrAndSalaryEarned" },
      select: (response) => response.ir_and_salary_earned,
      isEmpty: (rows) => rows.length === 0,
      emptyMessage: "No hay datos para generar el reporte IR.",
      errorMessage: "Ocurrió un error al generar el reporte IR.",
      render: async (data) => {
        const params = {
          data,
          branchName: ctx.branch,
          startDate: ctx.startDate,
          endDate: ctx.endDate,
          isFortnightly,
        };
        if (!ctx.isPdf) {
          await exportIrReportExcel({
            ...params,
            logoUrl: getCompanyLogoUrl(),
          });
          return;
        }
        await openPdfDocument(<IrReportPdfDocument {...params} />);
      },
    });

export const fortnightlyInssReport = inssReport(true);
export const monthlyInssReport = inssReport(false);
export const fortnightlyIrReport = irReport(true);
export const monthlyIrReport = irReport(false);

export const monthlyRetentionReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "MonthlyRetention" },
    select: (response) => response.monthly_retention,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage:
      "No hay datos para generar el informe de retenciones mensual.",
    errorMessage:
      "Ocurrió un error al generar el informe de retenciones mensual.",
    render: (report) =>
      exportMonthlyRetentionReportExcel({
        data: report.rows,
        branchName: ctx.branch,
      }),
  });

export const subsidiesReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "Subsidies" },
    select: (response) =>
      response.subsidies_totals
        ? {
            rows: response.subsidies_history ?? [],
            totals: response.subsidies_totals,
          }
        : null,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage:
      "No hay subsidios registrados para generar el reporte en este período.",
    errorMessage: "Ocurrió un error al generar el reporte de Subsidios.",
    render: async ({ rows, totals }) => {
      const params = {
        data: rows,
        totals,
        branchName: ctx.branch,
        startDate: ctx.startDate,
        endDate: ctx.endDate,
      };
      if (!ctx.isPdf) {
        await exportSubsidiesReportExcel({
          ...params,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(<SubsidiesReportPdfDocument {...params} />);
    },
  });
