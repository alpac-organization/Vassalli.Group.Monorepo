import { exportVacationPermissionsSummaryExcel } from "@app/modules/payroll/ui/pages/nomina/components/vacation-permissions-summary/excel/export-vacation-permissions-summary-excel";
import { VacationPermissionsSummaryPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-permissions-summary/vacation-permissions-summary-pdf-document";
import { VacationAccrualAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-accrual-area-pdf";
import { VacationControlAreaPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-control-area-pdf";
import { VacationControlPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/components/vacation-control-pdf";
import { exportVacationAccrualAreaExcel } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/export-vacation-accrual-area-excel";
import {
  toVacationControlAreaData,
  toVacationControlPages,
  toVacationLeaveSummaryHeader,
  toVacationLeaveSummaryRows,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-report-adapters";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";
import { getCompanyLogoUrl } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";

export const vacationAccrualAreaReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "VacationAccrualByArea" },
    select: (response) => response.vacation_accrual_by_area,
    isEmpty: (report) => report.areas.length === 0,
    emptyMessage:
      "No hay colaboradores disponibles para generar el acumulado de vacaciones aguinaldo.",
    errorMessage:
      "Ocurrió un error al generar el acumulado de vacaciones aguinaldo.",
    render: async (report) => {
      const params = {
        report,
        branchName: ctx.branch,
        startDate: report.start_date,
        endDate: report.end_date,
      };
      if (!ctx.isPdf) {
        await exportVacationAccrualAreaExcel({
          ...params,
          logoUrl: getCompanyLogoUrl(),
        });
        return;
      }
      await openPdfDocument(<VacationAccrualAreaPdfDocument {...params} />);
    },
  });

export const vacationControlReport: ReportDefinition = (_ctx, run) =>
  run({
    request: { report_type: "VacationControl" },
    select: (response) => response.vacation_control,
    isEmpty: (report) => report.collaborators.length === 0,
    emptyMessage:
      "No hay colaboradores disponibles para generar el control de vacaciones.",
    errorMessage: "Ocurrió un error al generar el control de vacaciones.",
    render: (report) =>
      openPdfDocument(
        <VacationControlPdfDocument
          pages={toVacationControlPages(report)}
          startDate={report.start_date}
          endDate={report.end_date}
        />,
      ),
  });

export const vacationControlAreaReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "VacationControlByArea" },
    select: (response) => response.vacation_control_by_area,
    isEmpty: (report) => report.areas.length === 0,
    emptyMessage:
      "No hay colaboradores disponibles para generar el control de vacaciones por área.",
    errorMessage:
      "Ocurrió un error al generar el control de vacaciones por área.",
    render: (report) =>
      openPdfDocument(
        <VacationControlAreaPdfDocument
          report={toVacationControlAreaData(report)}
          branchName={ctx.branch}
          startDate={report.start_date}
          endDate={report.end_date}
        />,
      ),
  });

export const vacationPermissionsSummaryReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "VacationLeaveSummary" },
    select: (response) => response.vacation_leave_summary,
    isEmpty: (report) => report.rows.length === 0,
    emptyMessage: "No hay permisos de vacaciones aprobados para esta quincena.",
    errorMessage: "Ocurrió un error al generar el descargue de vacaciones.",
    render: async (report) => {
      const header = toVacationLeaveSummaryHeader(report);
      const rows = toVacationLeaveSummaryRows(report);
      if (!ctx.isPdf) {
        await exportVacationPermissionsSummaryExcel({
          header,
          rows,
          branchName: ctx.branch,
          startDate: report.start_date,
          endDate: report.end_date,
        });
        return;
      }
      await openPdfDocument(
        <VacationPermissionsSummaryPdfDocument
          header={header}
          rows={rows}
          branchName={ctx.branch}
        />,
      );
    },
  });
