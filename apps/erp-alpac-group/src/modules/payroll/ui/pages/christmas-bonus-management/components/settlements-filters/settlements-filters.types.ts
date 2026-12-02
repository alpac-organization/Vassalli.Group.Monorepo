export type SettlementsFilterFormValues = {
  identification_number: string;
  period_end_year: string;
  branch_id: string;
  type: string;
  status: string;
};

export type SettlementsFiltersProps = {
  onApply: (values: SettlementsFilterFormValues) => void;
  onClear: () => void;
};
