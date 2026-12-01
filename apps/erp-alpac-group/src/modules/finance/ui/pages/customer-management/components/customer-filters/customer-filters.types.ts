import type { CustomerFiltersValues } from "../../customer-management.types";

export type CustomerFiltersProps = {
  onApply: (filters: CustomerFiltersValues) => void;
  onClear: () => void;
};