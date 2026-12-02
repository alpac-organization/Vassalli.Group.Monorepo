export type AdvancesFilterFormValues = {
  identification_number: string;
  period_end_year: string;
  branch_id: string;
  status: string;
};

export type AdvancesFiltersProps = {
  onApply: (values: AdvancesFilterFormValues) => void;
  onClear: () => void;
};
