import { memo } from "react";
import { Dropdown, InputText } from "@alpac/design-system";
import { Controller, useForm } from "react-hook-form";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { ConstitutionEnum } from "@app/core/enums/constitution.enum";
import {
  SupplierExclusiveStatusOptions,
  type SupplierExclusiveStatus,
} from "@app/core/enums/supplier-exclusive-status.enum";
import type { SupplierFilterValues } from "@app/modules/purchasing/ui/pages/supplier/supplier.types";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

type SupplierFilterForm = {
  identification_number: string;
  constitution_type?: string;
  commercial_name: string;
  exclusive_status?: SupplierExclusiveStatus;
};

type SupplierFiltersProps = {
  onApply: (filters: SupplierFilterValues) => void;
  onClear: () => void;
  shortcutsDisabled?: boolean;
};

const defaultFilterForm: SupplierFilterForm = {
  identification_number: "",
  constitution_type: undefined,
  commercial_name: "",
  exclusive_status: undefined,
};

const constitutionFilterOptions = Object.values(ConstitutionEnum)
  .map((item) => ({ value: item.stringValue, label: item.label }))
  .sort((a, b) => a.label.localeCompare(b.label));

const normalizeIdentification = (value: string) =>
  value.replace(/[-\s]/g, "").toUpperCase();

const toOptionalText = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export const SupplierFilters = memo(function SupplierFilters({
  onApply,
  onClear,
  shortcutsDisabled = false,
}: SupplierFiltersProps) {
  const { register, handleSubmit, control, reset, getValues } =
    useForm<SupplierFilterForm>({
      defaultValues: defaultFilterForm,
    });

  const handleApply = (data: SupplierFilterForm) => {
    onApply({
      identification_number: toOptionalText(
        normalizeIdentification(data.identification_number),
      ),
      commercial_name: toOptionalText(data.commercial_name),
      constitution_type: toOptionalText(data.constitution_type),
      exclusive_status: data.exclusive_status || undefined,
    });
  };

  const handleFormSubmit = (event?: React.FormEvent<HTMLFormElement>) => {
    if (event) {
      void handleSubmit(handleApply)(event);
      return;
    }
    handleApply(getValues());
  };

  const handleClear = () => {
    reset(defaultFilterForm);
    onClear();
  };

  const filterItems: FilterBarItem[] = [
    {
      id: "constitution_type",
      content: (
        <Controller
          name="constitution_type"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Tipo de constitución"
              placeholder="Seleccione..."
              appearance="dark"
              options={constitutionFilterOptions}
              value={field.value ?? null}
              onChange={(value) => {
                const next =
                  value === null || value === undefined || value === ""
                    ? undefined
                    : String(value);
                field.onChange(next);
              }}
              className={dropdownClassName}
              labelClassName={labelClassName}
              valueClassName={labelClassName}
            />
          )}
        />
      ),
    },
    {
      id: "exclusive_status",
      content: (
        <Controller
          name="exclusive_status"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Estado de exclusividad"
              placeholder="Seleccione..."
              appearance="dark"
              options={SupplierExclusiveStatusOptions}
              value={field.value ?? null}
              onChange={(value) => {
                const next =
                  value === null || value === undefined || value === ""
                    ? undefined
                    : (String(value) as SupplierExclusiveStatus);
                field.onChange(next);
              }}
              className={dropdownClassName}
              labelClassName={labelClassName}
              valueClassName={labelClassName}
            />
          )}
        />
      ),
    },
    {
      id: "commercial_name",
      content: (
        <InputText
          label="Nombre o razón social"
          placeholder="Ej. DIMAC o Razón social"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("commercial_name")}
        />
      ),
    },
    {
      id: "identification_number",
      content: (
        <Controller
          name="identification_number"
          control={control}
          render={({ field }) => (
            <InputText
              label="Identificación"
              placeholder="Ej. J0310000000001"
              className={inputClassName}
              labelClassName={labelClassName}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              onChange={(event) => {
                field.onChange(normalizeIdentification(event.target.value));
              }}
            />
          )}
        />
      ),
    },
  ];

  return (
    <FilterBar
      headerTitle="Filtros de búsqueda"
      headerSubtitle="Utiliza los filtros de búsqueda para una búsqueda más rápida."
      items={filterItems}
      onSubmit={handleFormSubmit}
      onClear={handleClear}
      shortcutsDisabled={shortcutsDisabled}
    />
  );
});
