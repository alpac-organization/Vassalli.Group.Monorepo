export type SettlementsFilterFormValues = {
  full_name: string;
  identification_number: string;
  branch_id: string;
  period_end_year: string;
  type: string;
  status: string;
};

export type SettlementsFiltersProps = {
  onApply: (values: SettlementsFilterFormValues) => void;
  onClear: () => void;
  showBranchFilter?: boolean;
};
