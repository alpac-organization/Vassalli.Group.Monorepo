import { Button, Dropdown } from "@alpac/design-system";
import { useEffect } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import {
  disciplinaryDropdownClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { ALL_OPTION_VALUE } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import type { DepreciationFilterValues } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";
import type { DepreciationFiltersProps } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-filters/depreciation-filters.types";

const DEFAULT_FILTERS = {
  status: ALL_OPTION_VALUE,
};

export const DepreciationFilters = ({
  title = "Filtros",
  description,
  registerLabel,
  branchOptions,
  statusOptions,
  branchId,
  onApply,
  onClear,
  onRegister,
}: DepreciationFiltersProps) => {
  const {
    handleSubmit,
    control,
    reset,
    resetField,
    formState: { isDirty },
  } = useForm<DepreciationFilterValues>({
    mode: "onChange",
    defaultValues: { ...DEFAULT_FILTERS, branch_id: branchId },
  });

  useEffect(() => {
    resetField("branch_id", { defaultValue: branchId });
  }, [branchId, resetField]);

  const onSubmit: SubmitHandler<DepreciationFilterValues> = (values) => {
    onApply(values);
    reset(values);
  };

  const handleClear = () => {
    reset({ ...DEFAULT_FILTERS, branch_id: branchId });
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col justify-center">
          <h3 className="m-0! p-0!">{title}</h3>
          <small className="text-gray-500 dark:text-gray-300">{description}</small>
        </div>
        <Button
          type="button"
          size="giant"
          label={registerLabel}
          styles={{ width: "max-content" }}
          className={disciplinaryPrimaryButtonClassName}
          disabled={!branchId}
          onClick={onRegister}
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          <Controller
            name="branch_id"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Sucursal"
                appearance="dark"
                placeholder="Seleccione una sucursal"
                value={field.value}
                onChange={(value) => field.onChange(String(value))}
                options={branchOptions}
                labelClassName={disciplinaryLabelClassName}
                valueClassName={disciplinaryLabelClassName}
                className={disciplinaryDropdownClassName}
              />
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Estado"
                appearance="dark"
                placeholder="Todos los estados"
                value={field.value}
                onChange={(value) => field.onChange(String(value))}
                options={statusOptions}
                labelClassName={disciplinaryLabelClassName}
                valueClassName={disciplinaryLabelClassName}
                className={disciplinaryDropdownClassName}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          <Button
            type="submit"
            size="giant"
            disabled={!isDirty}
            className={disciplinaryPrimaryButtonClassName}
            label="Aplicar filtros"
          />

          <Button
            type="button"
            size="giant"
            className={disciplinarySecondaryButtonClassName}
            label="Limpiar filtros"
            onClick={handleClear}
          />
        </div>
      </form>
    </div>
  );
};
