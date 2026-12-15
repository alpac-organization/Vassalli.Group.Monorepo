import { BacReportPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/bac-report-pdf/bac-report-pdf-document";
import { exportBacReportExcel } from "@app/modules/payroll/ui/pages/nomina/components/bac-report-pdf/excel/export-bac-report-excel";
import { CheckPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/check-pdf-document";
import { getReviewedSignatureImage } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import { exportConsolidatedAreaExcel } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/excel/export-consolidated-area-excel";
import { ConsolidatedAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/pdf/consolidated-area-pdf-document";
import { DeductionSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/deduction-review-pdf/deduction-review.pdf";
import { exportDeductionSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/deduction-review-pdf/excel/export-deduction-summary-excel";
import { exportIncomeSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/income-review-pdf/excel/export-income-summary-excel";
import { IncomeSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/income-review-pdf/income-summary-pdf-document";
import { PaymentReceiptDocument } from "@app/modules/payroll/ui/pages/nomina/components/payment-receipts/payment-receipt";
import { exportPayrollExcel } from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/utils/export-payroll-excel";
import { PayrollPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/payroll-pdf-document";
import { parseAdditionalDeductions } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/utils/parse-additional-deductions";
import {
  toBacRows,
  toConsolidatedAreaData,
  toPayrollItems,
  toPayrollReportData,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-adapters";
import {
  DEDUCTION_KEYS,
  INCOME_KEYS,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll.utls";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";
import {
  getCompanyLogoUrl,
  processSignature,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";

export const payrollReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "PayrollRows" },
    select: (response) => response.payroll_rows,
    isEmpty: (report) => report.total_rows === 0,
    emptyMessage:
      "No hay datos en la tabla de nómina para generar el reporte.",
    errorMessage: "Ocurrió un error al generar el reporte de nómina.",
    render: async (report) => {
      const data = toPayrollReportData(report);
      if (!ctx.isPdf) {
        await exportPayrollExcel({
          report: data,
          visibleKeys: ctx.visibleKeys,
          companyName: ctx.companyName,
          branchName: ctx.branchName,
          startDate: report.start_date,
          endDate: report.end_date,
          typePayroll: ctx.typePayroll ?? "Ordinary",
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      const preparedSignatureImageSrc = await processSignature(
        ctx.signatures.solicitado.signatureImage,
      );
      const reviewedSignatureImageSrc = await processSignature(
        getReviewedSignatureImage(ctx.signatures),
      );
      await openPdfDocument(
        <PayrollPdfDocument
          typePayroll={ctx.typePayroll ?? "Ordinary"}
          report={data}
          branchName={ctx.branch}
          companyName={ctx.companyName}
          startDate={report.start_date}
          endDate={report.end_date}
          visibleKeys={ctx.visibleKeys}
          preparedBy={{ name: ctx.signatures.solicitado.name }}
          reviewedBy={{
            name: ctx.signatures.revisado.name,
            role: ctx.signatures.revisado.role,
          }}
          preparedSignatureImageSrc={preparedSignatureImageSrc}
          reviewedSignatureImageSrc={reviewedSignatureImageSrc}
        />,
      );
    },
  });

export const paymentReceipts: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "PayrollRows" },
    select: (response) => response.payroll_rows,
    isEmpty: (report) =>
      !report.areas.some((area) => area.rows.some((row) => row.has_movements)),
    emptyMessage: "No hay datos disponibles para generar los recibos de pago.",
    errorMessage: "Ocurrió un error al generar los recibos de pago.",
    render: (report) =>
      openPdfDocument(
        <PaymentReceiptDocument
          data={toPayrollItems(report)}
          startDate={report.start_date}
          endDate={report.end_date}
          branchName={ctx.branch}
        />,
      ),
  });

export const paymentRequests: ReportDefinition = (ctx, run) =>
  run({
    request: {
      report_type: "PayrollRows",
      only_without_bank_account: true,
    },
    select: (response) => response.payroll_rows,
    isEmpty: (report) => report.total_rows === 0,
    emptyMessage:
      "No hay colaboradores sin cuenta bancaria para generar las solicitudes de pago.",
    errorMessage: "Ocurrió un error al generar las solicitudes de pago.",
    render: async (report) => {
      const signatureImageSrc = await processSignature(
        getReviewedSignatureImage(ctx.signatures),
      );
      await openPdfDocument(
        <CheckPdfDocument
          data={toPayrollItems(report)}
          startDate={report.start_date}
          endDate={report.end_date}
          branchName={ctx.branch}
          signatureImageSrc={signatureImageSrc}
        />,
      );
    },
  });

export const bacReport: ReportDefinition = (ctx, run) =>
  run({
    request: {
      report_type: "PayrollRows",
      only_with_bank_account: true,
    },
    select: (response) => response.payroll_rows,
    isEmpty: (report) => report.total_rows === 0,
    emptyMessage:
      "No hay colaboradores con cuenta bancaria registrada para generar el reporte BAC.",
    errorMessage: "Ocurrió un error al generar el reporte BAC.",
    render: async (report) => {
      const data = toBacRows(report);
      if (!ctx.isPdf) {
        await exportBacReportExcel({ data, branchName: ctx.branch });
        return;
      }
      await openPdfDocument(
        <BacReportPdfDocument
          data={data}
          total={report.totals.biweekly_salary}
          startDate={report.start_date}
          endDate={report.end_date}
          branchName={ctx.branch}
        />,
      );
    },
  });

export const incomeReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "PayrollRows" },
    select: (response) => response.payroll_rows,
    isEmpty: (report) => {
      const { totals } = toPayrollReportData(report);
      return INCOME_KEYS.every((key) => !totals[key as keyof typeof totals]);
    },
    emptyMessage:
      "No hay datos disponibles para generar el resumen de ingresos.",
    errorMessage: "Ocurrió un error al generar el resumen de ingresos.",
    render: async (report) => {
      const { areas, totals } = toPayrollReportData(report);
      const params = {
        areas,
        totals,
        branchName: ctx.branch,
        startDate: report.start_date,
        endDate: report.end_date,
        periodCode: report.start_date,
      };
      if (!ctx.isPdf) {
        await exportIncomeSummaryExcel({
          ...params,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(<IncomeSummaryPdfDocument {...params} />);
    },
  });

export const deductionReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "PayrollRows" },
    select: (response) => response.payroll_rows,
    isEmpty: (report) => {
      const deductions = parseAdditionalDeductions(
        toPayrollReportData(report).totals.deductions_additional_data,
      );
      return DEDUCTION_KEYS.every(
        (key) => !deductions?.[key as keyof typeof deductions],
      );
    },
    emptyMessage:
      "No hay datos disponibles para generar el resumen de deducciones.",
    errorMessage: "Ocurrió un error al generar el resumen de deducciones.",
    render: async (report) => {
      const { areas, totals } = toPayrollReportData(report);
      const params = {
        areas,
        totals,
        branchName: ctx.branch,
        startDate: report.start_date,
        endDate: report.end_date,
        periodCode: report.start_date,
      };
      if (!ctx.isPdf) {
        await exportDeductionSummaryExcel({
          ...params,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(<DeductionSummaryPdfDocument {...params} />);
    },
  });

export const consolidatedAreaReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "ConsolidatedByArea" },
    select: (response) => response.consolidated_by_area,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage:
      "No hay datos en la tabla de nómina para generar el reporte.",
    errorMessage:
      "Ocurrió un error al generar el reporte consolidado por área.",
    render: async (report) => {
      const data = toConsolidatedAreaData(report);
      if (!ctx.isPdf) {
        await exportConsolidatedAreaExcel({
          report: data,
          companyName: ctx.companyName,
          branchName: ctx.branchName,
          startDate: report.start_date,
          endDate: report.end_date,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      const preparedSignatureImageSrc = await processSignature(
        ctx.signatures.solicitado.signatureImage,
      );
      await openPdfDocument(
        <ConsolidatedAreaPdfDocument
          report={data}
          branchName={ctx.branch}
          companyName={ctx.companyName}
          startDate={report.start_date}
          endDate={report.end_date}
          preparedBy={{ name: ctx.signatures.solicitado.name }}
          preparedSignatureImageSrc={preparedSignatureImageSrc}
        />,
      );
    },
  });
