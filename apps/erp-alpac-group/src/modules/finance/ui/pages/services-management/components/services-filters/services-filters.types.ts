import type { ServicesFiltersValues } from "@app/modules/finance/ui/pages/services-management/services-management.types";

export type ServicesFiltersProps = {
  onApply: (filters: ServicesFiltersValues) => void;
  onClear: () => void;
};
