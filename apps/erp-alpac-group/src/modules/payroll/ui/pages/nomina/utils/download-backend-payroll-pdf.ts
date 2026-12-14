import { httpHandler } from "@app/core/adapters";
import { ReportsServices } from "@app/modules/payroll/infrastructure/services/reports-services/ReportsServices";
import { downloadPdfBlob } from "@app/modules/payroll/ui/utils/download-pdf-blob";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";

const reportsServices = new ReportsServices(httpHandler);

type DownloadBackendPayrollPdfParams = {
  action: Extract<
    PayrollActionValue,
    | "indemnification_report"
    | "purisima_report"
    | "travel_expenses_timeline_report"
    | "judicial_seizures_report"
    | "child_support_garnishments_report"
  >;
  companyId: string;
  moduleCode: string;
  branchId?: string;
  payrollId?: string;
  identificationNumber?: string;
  areaId?: string;
  startDate?: string;
  endDate?: string;
};

export async function downloadBackendPayrollPdf({
  action,
  companyId,
  moduleCode,
  branchId,
  payrollId,
  identificationNumber,
  areaId,
  startDate,
  endDate,
}: DownloadBackendPayrollPdfParams): Promise<void> {
  if (action === "indemnification_report") {
    const blob = await reportsServices.downloadIndemnificationPdf({
      company_id: companyId,
      module_code: moduleCode,
      branch_id: branchId,
      payroll_id: payrollId,
      identification_number: identificationNumber,
      area_id: areaId,
    });
    downloadPdfBlob(blob, `reporte-indemnizacion-${payrollId || "general"}.pdf`);
    return;
  }

  if (action === "purisima_report") {
    if (!payrollId) {
      throw new Error("Debe seleccionar una nómina para el reporte de Purísima.");
    }
    const blob = await reportsServices.downloadPurisimaPdf({
      company_id: companyId,
      module_code: moduleCode,
      branch_id: branchId,
      payroll_id: payrollId,
      identification_number: identificationNumber,
      area_id: areaId,
    });
    downloadPdfBlob(blob, `reporte-purisima-${payrollId}.pdf`);
    return;
  }

  if (action === "judicial_seizures_report") {
    if (!payrollId) {
      throw new Error("Debe seleccionar una nómina para el reporte de Embargos Judiciales.");
    }
    const blob = await reportsServices.downloadJudicialSeizuresPdf({
      company_id: companyId,
      module_code: moduleCode,
      branch_id: branchId,
      payroll_id: payrollId,
      identification_number: identificationNumber,
      area_id: areaId,
    });
    downloadPdfBlob(blob, `embargos-judiciales-${payrollId}.pdf`);
    return;
  }

  if (action === "child_support_garnishments_report") {
    if (!payrollId) {
      throw new Error("Debe seleccionar una nómina para el reporte de Embargos Alimenticios.");
    }
    const blob = await reportsServices.downloadChildSupportGarnishmentsPdf({
      company_id: companyId,
      module_code: moduleCode,
      branch_id: branchId,
      payroll_id: payrollId,
      identification_number: identificationNumber,
      area_id: areaId,
    });
    downloadPdfBlob(blob, `embargos-alimenticios-${payrollId}.pdf`);
    return;
  }

  if (!startDate || !endDate) {
    throw new Error("Debe especificar fecha de inicio y fin para la línea de tiempo.");
  }

  const blob = await reportsServices.downloadTravelExpensesTimelinePdf({
    company_id: companyId,
    module_code: moduleCode,
    branch_id: branchId,
    start_date: startDate,
    end_date: endDate,
    identification_number: identificationNumber,
    area_id: areaId,
  });
  downloadPdfBlob(blob, `linea-tiempo-viaticos-${startDate}-${endDate}.pdf`);
}
