import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Dropdown, InputText } from "@alpac/design-system";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import { DEFAULT_SALIDAS_FILTERS } from "./salidas.types";
import type { SalidasFilters } from "./salidas.types";
import type { SalidasSectionFiltersProps } from "./salidas-section-filters.types";

export const SalidasSectionFilters = function (props: SalidasSectionFiltersProps) {
  const { control, handleSubmit, reset, setValue, register } = useForm<SalidasFilters>({
    defaultValues: props.filters,
  });

  useEffect(() => {
    reset(props.filters);
  }, [props.filters, reset]);

  const onSubmit = (values: SalidasFilters) => {
    props.onApply(values);
    reset(values);
  };

  const handleClear = () => {
    reset(DEFAULT_SALIDAS_FILTERS);
    setValue("output_code", "", { shouldDirty: false });
    setValue("supply_request_code", "", { shouldDirty: false });
    setValue("fuel_request_code", "", { shouldDirty: false });
    setValue("reason_inventory_removal_id", "", { shouldDirty: false });
    setValue("request_type", "", { shouldDirty: false });
    setValue("status", null, { shouldDirty: false });
    props.onClear();
  };

  return (
    <form
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 items-end"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col min-w-0">
        <InputText
          label="Código de salida"
          placeholder="IS-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("output_code")}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <InputText
          label="Código de solicitud"
          placeholder="SR-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("supply_request_code")}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <Controller
          name="request_type"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Tipo de solicitud"
              value={field.value}
              options={[
                { value: "", label: "Todos" },
                { value: "Supply", label: "Insumos" },
                { value: "Fuel", label: "Combustibles" },
              ]}
              onChange={(e: unknown) => field.onChange(String((e as { target?: { value?: unknown } })?.target?.value ?? e))}
              placeholder="Todos"
              appearance="dark"
              labelClassName={labelClassName}
              className={dropdownClassName}
            />
          )}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Estado"
              value={field.value ?? ""}
              options={[
                { value: "", label: "Todos" },
                { value: "OutputPending", label: "Pendiente" },
                { value: "InProgress", label: "En progreso" },
                { value: "Dispatched", label: "Despachado" },
                { value: "Rejected", label: "Rechazado" },
              ]}
              onChange={(e: unknown) => {
                const val = String((e as { target?: { value?: unknown } })?.target?.value ?? e);
                field.onChange(val || null);
              }}
              placeholder="Todos"
              appearance="dark"
              labelClassName={labelClassName}
              className={dropdownClassName}
            />
          )}
        />
      </div>

      <FilterActions
        onClear={handleClear}
        shortcutsDisabled={props.shortcutsDisabled}
      />
    </form>
  );
};