import { Button, Dropdown, InputText } from "@alpac/design-system";
import { useBranchFilterOptions } from "@app/modules/payroll/ui/hooks/useBranchFilterOptions";
import type {
  FaultsFilterFormValues,
  FaultsFiltersProps,
} from "@app/modules/payroll/ui/pages/disciplinary-management/components/faults-filters/faults-filters.types";
import {
  FAULT_SEVERITY_FILTER_OPTIONS,
  FAULT_SOURCE_FILTER_OPTIONS,
  FAULT_STATUS_FILTER_OPTIONS,
  disciplinaryDropdownClassName,
  disciplinaryInputClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

const DEFAULT_VALUES: FaultsFilterFormValues = {
  full_name: "",
  branch_id: "all",
  code: "",
  catalog_code: "",
  severity: "all",
  status: "all",
  source: "all",
};

export const FaultsFilters = ({
  onApply,
  onClear,
  canWrite = false,
  onRegisterFault,
}: FaultsFiltersProps) => {
  const { branchOptions } = useBranchFilterOptions();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isDirty },
  } = useForm<FaultsFilterFormValues>({
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit: SubmitHandler<FaultsFilterFormValues> = (values) => {
    onApply(values);
  };

  const handleClear = () => {
    reset(DEFAULT_VALUES);
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col justify-center">
          <h3 className="m-0! p-0!">Filtros</h3>
          <small className="text-gray-500 dark:text-gray-300">
            Filtra faltas por nombre, sucursal, código de instancia, catálogo, severidad, estado u origen
          </small>
        </div>
        {canWrite && (
          <Button
            type="button"
            size="giant"
            label="Registrar falta"
            styles={{ width: "max-content" }}
            className={disciplinaryPrimaryButtonClassName}
            onClick={onRegisterFault}
          />
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          <InputText
            label="Nombre completo"
            className={disciplinaryInputClassName}
            labelClassName={disciplinaryLabelClassName}
            type="text"
            placeholder="Ingrese el nombre"
            {...register("full_name", {
              required: false,
              setValueAs: (value: string) =>
                value ? value.toString().trim() : "",
            })}
          />

          <Controller
            name="branch_id"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Sucursal"
                appearance="dark"
                placeholder="Todas las sucursales"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={branchOptions}
                labelClassName={disciplinaryLabelClassName}
                valueClassName={disciplinaryLabelClassName}
                className={disciplinaryDropdownClassName}
              />
            )}
          />

          <InputText
            label="Código de falta"
            className={disciplinaryInputClassName}
            labelClassName={disciplinaryLabelClassName}
            placeholder="Ej. FLT-ALP-2026-001"
            {...register("code")}
          />

          <InputText
            label="Código catálogo"
            className={disciplinaryInputClassName}
            labelClassName={disciplinaryLabelClassName}
            placeholder="Ej. FL-ALP-01"
            {...register("catalog_code")}
          />

          <Controller
            name="severity"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Severidad"
                appearance="dark"
                placeholder="Todas las severidades"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={FAULT_SEVERITY_FILTER_OPTIONS}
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
                onChange={(value) => field.onChange(value)}
                options={FAULT_STATUS_FILTER_OPTIONS}
                labelClassName={disciplinaryLabelClassName}
                valueClassName={disciplinaryLabelClassName}
                className={disciplinaryDropdownClassName}
              />
            )}
          />

          <Controller
            name="source"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Origen"
                appearance="dark"
                placeholder="Todos los orígenes"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={FAULT_SOURCE_FILTER_OPTIONS}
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
