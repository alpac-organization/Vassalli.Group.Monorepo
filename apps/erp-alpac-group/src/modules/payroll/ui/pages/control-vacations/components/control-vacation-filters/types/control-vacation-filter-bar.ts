export interface ControlVacationFiltersBarProps {
  onApply: (filters: { full_name?: string; identification_number?: string; work_area_id?: number }) => void;
  onClear: () => void;
  isApplyingFilters?: boolean;
}
