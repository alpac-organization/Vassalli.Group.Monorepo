export type SanctionsFilterFormValues = {
  full_name: string;
  branch_id: string;
  code: string;
  sanction_type: string;
  sanction_status: string;
};

export type SanctionsFiltersProps = {
  onApply: (values: SanctionsFilterFormValues) => void;
  onClear: () => void;
};
