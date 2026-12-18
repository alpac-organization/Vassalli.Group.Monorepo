import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { Dropdown, InputText } from "@alpac/design-system";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";

import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import { REQUEST_STATUS_OPTIONS } from "../../utils/request-status";

import type {
  FuelRequestsFilters,
  FuelRequestsSectionFiltersProps,
} from "./fuel-requests-section-filters.types";

export const FuelRequestsSectionFilters = function (
  props: FuelRequestsSectionFiltersProps,
) {
  const { register, control, handleSubmit, reset, setValue } =
    useForm<FuelRequestsFilters>({
      defaultValues: props.filters,
    });

  useEffect(() => {
    reset(props.filters);
  }, [props.filters, reset]);

  const handleClear = () => {
    reset({
      page_number: 1,
      page_size: 10,
    });
    setValue("code", "", { shouldDirty: false });
    setValue("equipment_id", "", { shouldDirty: false });
    setValue("status", undefined, { shouldDirty: false });

    props.onClear();
  };

  const onSubmit = (values: FuelRequestsFilters) => {
    props.onApply(values);
    reset(values);
  };

  return (
    <form
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 items-end"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col min-w-0">
        <InputText
          label="Código de solicitud"
          placeholder="FR-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("code")}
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
              options={REQUEST_STATUS_OPTIONS}
              onChange={(e: any) =>
                field.onChange(e?.target?.value ?? (e || undefined))
              }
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
          name="equipment_id"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Activo Fijo"
              value={field.value}
              options={[
                { value: "", label: "Todos" },
                ...(props.machineryOptions ?? []),
              ]}
              onChange={(e: any) => field.onChange(e?.target?.value ?? e)}
              placeholder={props.isMachineryLoading ? "Cargando..." : "Todos"}
              appearance="dark"
              labelClassName={labelClassName}
              className={dropdownClassName}
              disabled={props.isMachineryLoading}
            />
          )}
        />
      </div>

      <FilterActions onClear={handleClear} />
    </form>
  );
};
