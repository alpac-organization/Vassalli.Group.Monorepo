export interface ControlVacationFiltersBarProps {
  selectedBranch?: string | null;
  onApply: (filters: {
    full_name?: string;
    identification_number?: string;
    branch_id?: string;
    work_area_id?: number;
  }) => void;
  onClear: () => void;
  isApplyingFilters?: boolean;
}
