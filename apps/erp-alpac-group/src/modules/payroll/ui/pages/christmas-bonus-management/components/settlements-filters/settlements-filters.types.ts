export type SettlementsFilterFormValues = {
  full_name: string;
  identification_number: string;
  branch_id: string;
  type: string;
  status: string;
};

export type SettlementsFiltersProps = {
  onApply: (values: SettlementsFilterFormValues) => void;
  onClear: () => void;
  onExport?: () => void;
  isExporting?: boolean;
  canExport?: boolean;
  showBranchFilter?: boolean;
};
