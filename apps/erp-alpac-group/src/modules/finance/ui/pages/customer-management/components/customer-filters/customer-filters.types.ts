import type { CustomerFiltersValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";

export type CustomerFiltersProps = {
  onApply: (filters: CustomerFiltersValues) => void;
  onClear: () => void;
};