import { AccumulatedPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/accumulated-pdf/accumulated-pdf-document";
import { exportAccumulatedHistoryExcel } from "@app/modules/payroll/ui/pages/nomina/components/accumulated-pdf/excel/export-accumulated-history-excel";
import { EmployeeReceivablesPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/employee-receivables-pdf/employee-receivables-pdf-document";
import { exportEmployeeReceivablesExcel } from "@app/modules/payroll/ui/pages/nomina/components/employee-receivables-pdf/excel/export-employee-receivables-excel";
import {
  toAccumulatedHistoryRows,
  toEmployeeReceivableItems,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-adapters";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import {
  getCompanyLogoUrl,
  processSignature,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";

export const accumulatedHistoryReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "AccumulatedHistory" },
    select: (response) => response.accumulated_history_report,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage:
      "No hay datos disponibles para generar el historial acumulado.",
    errorMessage:
      "Ocurrió un error al generar el reporte de historial acumulado.",
    render: async (report) => {
      const params = {
        data: toAccumulatedHistoryRows(report, ctx.filters.payroll_id ?? ""),
        totals: report.totals,
        branchName: ctx.branch,
        startDate: formatDateToSpanishWords(report.start_date),
        endDate: report.end_date,
      };
      if (!ctx.isPdf) {
        await exportAccumulatedHistoryExcel({
          ...params,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      const reviewedSignatureImageSrc = await processSignature(
        ctx.signatures.solicitado.signatureImage,
      );
      await openPdfDocument(
        <AccumulatedPdfDocument
          {...params}
          reviewedBy={{
            name: ctx.signatures.solicitado.name,
            role: ctx.signatures.solicitado.role,
          }}
          reviewedSignatureImageSrc={reviewedSignatureImageSrc}
        />,
      );
    },
  });

export const employeeReceivablesReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "EmployeeReceivables" },
    select: (response) => response.employee_receivables,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage: "No hay préstamos con saldo por cobrar.",
    errorMessage:
      "Ocurrió un error al generar el reporte de saldos por cobrar a empleados.",
    render: async (report) => {
      const params = {
        data: toEmployeeReceivableItems(report),
        totals: report.totals,
        exchangeRate: report.exchange_rate,
        exchangeRateDate: report.exchange_rate_date,
        companyName: ctx.companyName ?? "",
      };
      if (!ctx.isPdf) {
        await exportEmployeeReceivablesExcel({
          ...params,
          branchName: ctx.branchName,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      const preparedSignatureImageSrc = await processSignature(
        ctx.signatures.solicitado.signatureImage,
      );
      await openPdfDocument(
        <EmployeeReceivablesPdfDocument
          {...params}
          preparedBy={{
            name: ctx.signatures.solicitado.name,
            role: ctx.signatures.solicitado.role,
          }}
          preparedSignatureImageSrc={preparedSignatureImageSrc}
          logoUrl={getCompanyLogoUrl()}
        />,
      );
    },
  });
