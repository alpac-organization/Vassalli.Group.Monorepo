export type FaultsFilterFormValues = {
  full_name: string;
  branch_id: string;
  code: string;
  catalog_code: string;
  severity: string;
  status: string;
  source: string;
};

export type FaultsFiltersProps = {
  onApply: (values: FaultsFilterFormValues) => void;
  onClear: () => void;
  canWrite?: boolean;
  onRegisterFault?: () => void;
};
