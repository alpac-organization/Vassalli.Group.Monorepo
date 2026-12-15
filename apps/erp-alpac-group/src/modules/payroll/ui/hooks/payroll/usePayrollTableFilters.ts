import { useCallback, useState } from "react";
import type { PayrollCollaboratorFilterFields } from "@app/modules/payroll/ui/pages/nomina/components/payroll-filters/payroll-filtersbar.types";

export type PayrollTableFilterValues = {
  identification: string;
  fullName: string;
  workArea: string | null;
  jobPosition: string | null;
};

export const EMPTY_PAYROLL_TABLE_FILTERS: PayrollTableFilterValues = {
  identification: "",
  fullName: "",
  workArea: null,
  jobPosition: null,
};

export const normalizePayrollTableFilters = (
  data: PayrollCollaboratorFilterFields,
): PayrollTableFilterValues => ({
  identification: (data.identification_number ?? "").trim().replace(/-/g, ""),
  fullName: data.full_name?.trim() ?? "",
  workArea: data.work_area?.trim() ? data.work_area : null,
  jobPosition: data.job_position?.trim() ? data.job_position : null,
});

export function usePayrollTableFilters() {
  const [filters, setFilters] = useState(EMPTY_PAYROLL_TABLE_FILTERS);
  const [pageNumber, setPageNumber] = useState(1);

  const applyFilters = useCallback((data: PayrollCollaboratorFilterFields) => {
    setFilters(normalizePayrollTableFilters(data));
    setPageNumber(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_PAYROLL_TABLE_FILTERS);
    setPageNumber(1);
  }, []);

  const resetPage = useCallback(() => setPageNumber(1), []);

  return {
    filters,
    pageNumber,
    setPageNumber,
    resetPage,
    applyFilters,
    clearFilters,
  };
}
