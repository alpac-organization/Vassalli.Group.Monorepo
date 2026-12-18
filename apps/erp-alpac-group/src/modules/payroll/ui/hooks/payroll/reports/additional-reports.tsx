import { exportChildSupportGarnishmentsExcel } from "@app/modules/payroll/ui/pages/nomina/components/child-support-garnishments-report/export-child-support-garnishments-excel";
import { ChildSupportGarnishmentsPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/child-support-garnishments-report/child-support-garnishments-pdf-document";
import { exportIndemnificationExcel } from "@app/modules/payroll/ui/pages/nomina/components/indemnification-report/export-indemnification-excel";
import { IndemnificationPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/indemnification-report/indemnification-pdf-document";
import { exportJudicialSeizuresExcel } from "@app/modules/payroll/ui/pages/nomina/components/judicial-seizures-report/export-judicial-seizures-excel";
import { JudicialSeizuresPdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/judicial-seizures-report/judicial-seizures-pdf-document";
import { exportTravelExpensesTimelineExcel } from "@app/modules/payroll/ui/pages/nomina/components/travel-expenses-timeline-report/export-travel-expenses-timeline-excel";
import { TravelExpensesTimelinePdfDocument } from "@app/modules/payroll/ui/pages/nomina/components/travel-expenses-timeline-report/travel-expenses-timeline-pdf-document";
import { getCompanyLogoUrl } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.helpers";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";

export const indemnificationReport: ReportDefinition = (ctx, run) =>
  run({
    requiresPayroll: false,
    request: { report_type: "Indemnification" },
    select: (response) => response.indemnifications,
    isEmpty: (rows) => rows.length === 0,
    emptyMessage:
      "No se encontraron registros de indemnización para los filtros seleccionados.",
    errorMessage:
      "Ocurrió un error al generar el reporte de indemnización.",
    render: async (rows) => {
      const logoUrl = getCompanyLogoUrl();
      if (!ctx.isPdf) {
        await exportIndemnificationExcel({
          rows,
          branchName: ctx.branch,
          startDate: ctx.startDate,
          endDate: ctx.endDate,
          logoUrl,
        });
        return;
      }
      await openPdfDocument(
        <IndemnificationPdfDocument
          rows={rows}
          branchName={ctx.branch}
          startDate={ctx.startDate}
          endDate={ctx.endDate}
          logoUrl={logoUrl}
        />,
      );
    },
  });

export const judicialSeizuresReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "JudicialSeizures" },
    select: (response) => response.judicial_seizures,
    isEmpty: (rows) => rows.length === 0,
    emptyMessage:
      "No se encontraron embargos judiciales para los filtros seleccionados.",
    errorMessage:
      "Ocurrió un error al generar el reporte de embargos judiciales.",
    render: async (rows) => {
      const logoUrl = getCompanyLogoUrl();
      if (!ctx.isPdf) {
        await exportJudicialSeizuresExcel({
          rows,
          branchName: ctx.branch,
          startDate: ctx.startDate,
          endDate: ctx.endDate,
          logoUrl,
        });
        return;
      }
      await openPdfDocument(
        <JudicialSeizuresPdfDocument
          rows={rows}
          branchName={ctx.branch}
          startDate={ctx.startDate}
          endDate={ctx.endDate}
          logoUrl={logoUrl}
        />,
      );
    },
  });

export const childSupportGarnishmentsReport: ReportDefinition = (ctx, run) =>
  run({
    request: { report_type: "ChildSupportGarnishments" },
    select: (response) => response.child_support_garnishments,
    isEmpty: (rows) => rows.length === 0,
    emptyMessage:
      "No se encontraron embargos alimenticios para los filtros seleccionados.",
    errorMessage:
      "Ocurrió un error al generar el reporte de embargos alimenticios.",
    render: async (rows) => {
      const logoUrl = getCompanyLogoUrl();
      if (!ctx.isPdf) {
        await exportChildSupportGarnishmentsExcel({
          rows,
          branchName: ctx.branch,
          startDate: ctx.startDate,
          endDate: ctx.endDate,
          logoUrl,
        });
        return;
      }
      await openPdfDocument(
        <ChildSupportGarnishmentsPdfDocument
          rows={rows}
          branchName={ctx.branch}
          startDate={ctx.startDate}
          endDate={ctx.endDate}
          logoUrl={logoUrl}
        />,
      );
    },
  });

export const travelExpensesTimelineReport: ReportDefinition = async (
  ctx,
  run,
) => {
  const { timelineStartDate, timelineEndDate } = ctx;
  if (!timelineStartDate || !timelineEndDate) {
    ctx.onError(
      "Debe especificar fecha de inicio y fin para la línea de tiempo.",
    );
    return;
  }
  if (timelineEndDate < timelineStartDate) {
    ctx.onError("La fecha final no puede ser menor que la fecha inicial.");
    return;
  }

  await run({
    requiresPayroll: false,
    request: {
      payroll_id: undefined,
      payroll_type: undefined,
      report_type: "TravelExpensesTimeline",
      start_date: timelineStartDate,
      end_date: timelineEndDate,
    },
    select: (response) => response.travel_expenses_timeline,
    isEmpty: (rows) => rows.length === 0,
    emptyMessage:
      "No se encontraron pagos de viáticos en el rango de fechas seleccionado.",
    errorMessage:
      "Ocurrió un error al generar la línea de tiempo de viáticos.",
    render: async (rows) => {
      const logoUrl = getCompanyLogoUrl();
      if (!ctx.isPdf) {
        await exportTravelExpensesTimelineExcel({
          rows,
          branchName: ctx.branch,
          startDate: timelineStartDate,
          endDate: timelineEndDate,
          logoUrl,
        });
        return;
      }
      await openPdfDocument(
        <TravelExpensesTimelinePdfDocument
          rows={rows}
          branchName={ctx.branch}
          startDate={timelineStartDate}
          endDate={timelineEndDate}
          logoUrl={logoUrl}
        />,
      );
    },
  });
};
