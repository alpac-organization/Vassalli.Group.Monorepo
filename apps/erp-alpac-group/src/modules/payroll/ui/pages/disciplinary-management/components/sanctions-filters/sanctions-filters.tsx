import { Button, Dropdown, InputText } from "@alpac/design-system";
import { useBranchFilterOptions } from "@app/modules/payroll/ui/hooks/useBranchFilterOptions";
import type {
  SanctionsFilterFormValues,
  SanctionsFiltersProps,
} from "@app/modules/payroll/ui/pages/disciplinary-management/components/sanctions-filters/sanctions-filters.types";
import {
  SANCTION_STATUS_FILTER_OPTIONS,
  SANCTION_TYPE_FILTER_OPTIONS,
  disciplinaryDropdownClassName,
  disciplinaryInputClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

const DEFAULT_VALUES: SanctionsFilterFormValues = {
  full_name: "",
  branch_id: "all",
  code: "",
  sanction_type: "all",
  sanction_status: "all",
};

export const SanctionsFilters = ({
  onApply,
  onClear,
}: SanctionsFiltersProps) => {
  const { branchOptions } = useBranchFilterOptions();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isDirty },
  } = useForm<SanctionsFilterFormValues>({
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit: SubmitHandler<SanctionsFilterFormValues> = (values) => {
    onApply(values);
  };

  const handleClear = () => {
    reset(DEFAULT_VALUES);
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-center dark:border-t-neutral-600">
        <h3 className="m-0! p-0!">Filtros</h3>
        <small className="text-gray-500 dark:text-gray-300">
          Filtra sanciones por nombre, sucursal, código de instancia, tipo o estado
        </small>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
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
          label="Código de sanción"
          className={disciplinaryInputClassName}
          labelClassName={disciplinaryLabelClassName}
          placeholder="Ej. SAN-ALP-2026-001"
          {...register("code")}
        />

        <Controller
          name="sanction_type"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Tipo de sanción"
              appearance="dark"
              placeholder="Todos los tipos"
              value={field.value}
              onChange={(value) => field.onChange(value)}
              options={SANCTION_TYPE_FILTER_OPTIONS}
              labelClassName={disciplinaryLabelClassName}
              valueClassName={disciplinaryLabelClassName}
              className={disciplinaryDropdownClassName}
            />
          )}
        />

        <Controller
          name="sanction_status"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Estado"
              appearance="dark"
              placeholder="Todos los estados"
              value={field.value}
              onChange={(value) => field.onChange(value)}
              options={SANCTION_STATUS_FILTER_OPTIONS}
              labelClassName={disciplinaryLabelClassName}
              valueClassName={disciplinaryLabelClassName}
              className={disciplinaryDropdownClassName}
            />
          )}
        />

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
      </form>
    </div>
  );
};
