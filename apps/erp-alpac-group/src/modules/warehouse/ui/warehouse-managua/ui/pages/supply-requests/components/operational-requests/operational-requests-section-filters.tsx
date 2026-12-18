import { Dropdown, InputText } from "@alpac/design-system";
import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";

import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import { REQUEST_STATUS_OPTIONS } from "../../utils/request-status";

import type { OperationalRequestsFilters } from "./operational-requests.types";
import type { OperationalRequestsSectionFiltersProps } from "./operational-requests-section-filters.types";

export const OperationalRequestsSectionFilters = function (
  props: OperationalRequestsSectionFiltersProps,
) {
  const { register, control, handleSubmit, reset, setValue } =
    useForm<OperationalRequestsFilters>({
      defaultValues: props.filters,
    });

  useEffect(() => {
    reset(props.filters);
  }, [props.filters, reset]);

  const handleClear = () => {
    const clearedFilters: OperationalRequestsFilters = {
      page_number: 1,
      page_size: 10,
    };

    reset(clearedFilters);
    setValue("code", "", { shouldDirty: false });
    setValue("po_code", "", { shouldDirty: false });
    setValue("branch_id", "", { shouldDirty: false });
    setValue("reason_use", undefined, { shouldDirty: false });
    setValue("status", undefined, { shouldDirty: false });

    props.onClear();
  };

  const onSubmit = (values: OperationalRequestsFilters) => {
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
          placeholder="OR-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("code")}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <InputText
          label="Código de PO"
          placeholder="PO-01"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("po_code")}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <Controller
          name="reason_use"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Motivo de solicitud"
              value={field.value}
              options={[
                { value: "Sale", label: "Venta" },
                { value: "Operation", label: "Operativo" },
              ]}
              onChange={(e) => {
                field.onChange(e);
              }}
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
              options={REQUEST_STATUS_OPTIONS}
              onChange={(e) => {
                field.onChange(e ? e : undefined);
              }}
              placeholder="Todos"
              appearance="dark"
              labelClassName={labelClassName}
              className={dropdownClassName}
            />
          )}
        />
      </div>

      <FilterActions onClear={handleClear} />
    </form>
  );
};
