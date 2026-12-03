export type AdvancesFilterFormValues = {
  identification_number: string;
  branch_id: string;
  status: string;
};

export type AdvancesFiltersProps = {
  onApply: (values: AdvancesFilterFormValues) => void;
  onClear: () => void;
  // Oculta el filtro de sucursal (la vista ya está acotada a la sucursal del usuario).
  hideBranch?: boolean;
};
