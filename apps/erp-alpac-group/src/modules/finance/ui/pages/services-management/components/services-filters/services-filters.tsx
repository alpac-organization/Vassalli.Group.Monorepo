import { useState } from "react";
import { InputText } from "@alpac/design-system";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import type { ServicesFiltersValues } from "@app/modules/finance/ui/pages/services-management/services-management.types";
import type { ServicesFiltersProps } from "./services-filters.types";

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

const initialFilters: ServicesFiltersValues = { search: "" };

export function ServicesFilters({ onApply, onClear }: ServicesFiltersProps) {
  const [filters, setFilters] = useState<ServicesFiltersValues>(initialFilters);

  const handleClear = () => {
    setFilters(initialFilters);
    onClear();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply(filters);
      }}
      className="grid w-full min-w-0 items-end gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
    >
      <InputText
        label="Búsqueda"
        labelClassName={labelClassName}
        placeholder="Buscar por nombre o código..."
        value={filters.search}
        onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
        className={inputClassName}
      />
      <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-1">
        <FilterActions onClear={handleClear} />
      </div>
    </form>
  );
}
