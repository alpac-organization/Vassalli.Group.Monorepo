import { useState } from "react";
import { Dropdown, InputText } from "@alpac/design-system";
import { ConstitutionEnum } from "@app/core/enums/constitution.enum";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import type { CustomerFiltersValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import type { CustomerFiltersProps } from "@app/modules/finance/ui/pages/customer-management/components/customer-filters/customer-filters.types";

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";
const labelClassName = "text-black! dark:text-white!";

const initialFilters: CustomerFiltersValues = {
  legal_name: "",
  identification_number: "",
  customer_type: "",
};

export function CustomerFilters({ onApply, onClear }: CustomerFiltersProps) {
  const [filters, setFilters] = useState<CustomerFiltersValues>(initialFilters);

  const typeOptions = Object.values(ConstitutionEnum).map((opt) => ({ label: opt.label, value: opt.stringValue }));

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
        label="Razón social / Nombre"
        labelClassName={labelClassName}
        placeholder="Buscar por nombre..."
        value={filters.legal_name}
        onChange={(e) => setFilters((prev) => ({ ...prev, legal_name: e.target.value }))}
        className={inputClassName}
      />
      <InputText
        label="Identificación"
        labelClassName={labelClassName}
        placeholder="Buscar por identificación..."
        value={filters.identification_number}
        onChange={(e) => setFilters((prev) => ({ ...prev, identification_number: e.target.value }))}
        className={inputClassName}
      />
      <Dropdown
        label="Tipo de cliente"
        labelClassName={labelClassName}
        appearance="dark"
        options={typeOptions}
        value={filters.customer_type || null}
        onChange={(value) => setFilters((prev) => ({ ...prev, customer_type: String(value ?? "") }))}
        className={dropdownClassName}
        valueClassName="text-black! dark:text-white!"
        placeholder="Todos"
      />
      <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-1">
        <FilterActions onClear={handleClear} />
      </div>
    </form>
  );
}