import { useState } from "react";
import { Dropdown, InputText } from "@alpac/design-system";

import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import { ContractStatusOptions } from "@app/modules/finance/domain/enums/contract-status.enum";
import type { ContractFiltersValues } from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

interface ContractFiltersProps {
  customers: { label: string; value: string }[];
  onApply: (values: ContractFiltersValues) => void;
  onClear: () => void;
}

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

const initialFilters: ContractFiltersValues = {
  search: "",
  customer_id: "",
  status: "",
  start_date: "",
  end_date: "",
};

export function ContractFilters({
  customers,
  onApply,
  onClear,
}: ContractFiltersProps) {
  const [filters, setFilters] = useState<ContractFiltersValues>(initialFilters);

  const handleClear = () => {
    setFilters(initialFilters);
    onClear();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply(filters);
      }}
      className="grid w-full min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <InputText
        label="N° contrato / cliente / bodega"
        labelClassName={labelClassName}
        placeholder="Buscar..."
        value={filters.search}
        onChange={(event) =>
          setFilters((previous) => ({ ...previous, search: event.target.value }))
        }
        className={inputClassName}
      />

      <Dropdown
        label="Cliente"
        labelClassName={labelClassName}
        appearance="dark"
        options={customers}
        value={filters.customer_id || null}
        onChange={(value) =>
          setFilters((previous) => ({
            ...previous,
            customer_id: String(value ?? ""),
          }))
        }
        className={inputClassName}
        valueClassName="text-black! dark:text-white!"
        placeholder="Todos los clientes"
      />

      <Dropdown
        label="Estado"
        labelClassName={labelClassName}
        appearance="dark"
        options={ContractStatusOptions}
        value={filters.status || null}
        onChange={(value) =>
          setFilters((previous) => ({
            ...previous,
            status: String(value ?? ""),
          }))
        }
        className={inputClassName}
        valueClassName="text-black! dark:text-white!"
        placeholder="Todos los estados"
      />

      <InputText
        label="Vigente desde"
        labelClassName={labelClassName}
        type="date"
        value={filters.start_date}
        onChange={(event) =>
          setFilters((previous) => ({
            ...previous,
            start_date: event.target.value,
          }))
        }
        className={inputClassName}
      />

      <InputText
        label="Vigente hasta"
        labelClassName={labelClassName}
        type="date"
        value={filters.end_date}
        onChange={(event) =>
          setFilters((previous) => ({
            ...previous,
            end_date: event.target.value,
          }))
        }
        className={inputClassName}
      />

      <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-2">
        <FilterActions onClear={handleClear} />
      </div>
    </form>
  );
}
