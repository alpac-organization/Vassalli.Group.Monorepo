export type AdvancesFilterFormValues = {
  full_name: string;
  identification_number: string;
  branch_id: string;
  status: string;
};

export type AdvancesFiltersProps = {
  onApply: (values: AdvancesFilterFormValues) => void;
  onClear: () => void;
  showBranchFilter?: boolean;
};
