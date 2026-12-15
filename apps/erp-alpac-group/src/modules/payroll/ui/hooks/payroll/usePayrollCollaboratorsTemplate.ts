import { useCallback, useState } from "react";
import { httpHandler } from "@app/core/adapters/axiosAdapter";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { PayrollRequest } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-request";
import { PayrollServices } from "@app/modules/payroll/infrastructure/services/payroll-services/PayrollServices";
import { PAYROLL_PAGE_SIZE } from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";
import { exportCollaboratorsExcelTemplate } from "@app/modules/payroll/ui/pages/nomina/utils/export-collaborators-excel-template";
import type { PayrollTableFilterValues } from "@app/modules/payroll/ui/hooks/payroll/usePayrollTableFilters";

const payrollServices = new PayrollServices(httpHandler);

type UsePayrollCollaboratorsTemplateProps = {
  companyId?: string | null;
  moduleCode?: string | null;
  type: PayrollType | null;
  branch: string | null;
  filters: PayrollTableFilterValues;
  totalRecords: number;
  branchName?: string | null;
  onError: (message: string) => void;
};

export function usePayrollCollaboratorsTemplate({
  companyId,
  moduleCode,
  type,
  branch,
  filters,
  totalRecords,
  branchName,
  onError,
}: UsePayrollCollaboratorsTemplateProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const download = useCallback(async () => {
    if (!type || !branch || !companyId || !moduleCode) return;
    if (totalRecords <= 0) {
      onError("No hay colaboradores en la nómina para generar la plantilla.");
      return;
    }

    try {
      setIsDownloading(true);

      const response = await payrollServices.getPayroll({
        companie_id: companyId,
        module_code: moduleCode,
        type,
        branch_id: branch,
        identification_number: filters.identification || undefined,
        work_area_id: filters.workArea || undefined,
        job_position_id: filters.jobPosition || undefined,
        page_number: 1,
        page_size: totalRecords > 0 ? totalRecords : PAYROLL_PAGE_SIZE,
      } as PayrollRequest);

      const rows = (response.payroll_details?.items ?? [])
        .filter((item) => item.collaborator?.identification_number?.trim())
        .map((item) => ({
          identificacion: item.collaborator!.identification_number.trim(),
          nombre: item.collaborator!.full_name?.trim() ?? "",
          valor: 0,
        }));

      if (rows.length === 0) {
        onError("No hay colaboradores disponibles para generar la plantilla.");
        return;
      }

      await exportCollaboratorsExcelTemplate({ rows, branchName });
    } catch {
      onError(
        "Ocurrió un error al generar la plantilla Excel, intente nuevamente mas tarde.",
      );
    } finally {
      setIsDownloading(false);
    }
  }, [
    type,
    branch,
    companyId,
    moduleCode,
    totalRecords,
    filters.identification,
    filters.workArea,
    filters.jobPosition,
    branchName,
    onError,
  ]);

  return { download, isDownloading };
}
