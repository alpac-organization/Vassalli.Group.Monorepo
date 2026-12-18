import { Button, Dropdown, InputText } from "@alpac/design-system";
import type {
  AdvancesFilterFormValues,
  AdvancesFiltersProps,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters.types";
import {
  ADVANCES_DEFAULT_FILTERS,
  CHRISTMAS_BONUS_ADVANCE_STATUS_FILTER_OPTIONS,
  christmasBonusDropdownClassName,
  christmasBonusInputClassName,
  christmasBonusLabelClassName,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useChristmasBonusFilterOptions } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-christmas-bonus-filter-options";
import { IdentificationEnum } from "@app/core/enums/identification.enum";
import {
  formatIdentificationNumber,
  validateIdentificationNumber,
} from "@app/shared/utils/string.utils";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

export const AdvancesFilters = ({
  onApply,
  onClear,
  showBranchFilter = false,
}: AdvancesFiltersProps) => {
  const { branchOptions, advanceCycleOptions } = useChristmasBonusFilterOptions();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isDirty, errors },
  } = useForm<AdvancesFilterFormValues>({
    mode: "onChange",
    defaultValues: ADVANCES_DEFAULT_FILTERS,
  });

  const identificationField = register("identification_number", {
    validate: (value?: string) =>
      validateIdentificationNumber(
        value ?? "",
        IdentificationEnum.NATIONAL_ID.value,
      ),
    setValueAs: (value: string) =>
      value ? value.toString().replace(/-/g, "").toUpperCase().trim() : "",
    onChange: (event) => {
      event.target.value = formatIdentificationNumber(event.target.value);
    },
  });

  const onSubmit: SubmitHandler<AdvancesFilterFormValues> = (values) => {
    onApply(values);
  };

  const handleClear = () => {
    reset(ADVANCES_DEFAULT_FILTERS);
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-center">
        <h3 className="m-0! p-0!">Filtros</h3>
        <small className="text-gray-500 dark:text-gray-300">
          {showBranchFilter
            ? "Filtra adelantos por nombre, identificación, sucursal, ciclo o estado"
            : "Filtra adelantos por nombre, identificación, ciclo o estado"}
        </small>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div
          className={`grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:grid-cols-3 ${showBranchFilter ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}
        >
          <InputText
            label="Nombre completo"
            className={christmasBonusInputClassName}
            labelClassName={christmasBonusLabelClassName}
            type="text"
            placeholder="Ingrese el nombre"
            error={errors.full_name?.message}
            {...register("full_name", {
              required: false,
              setValueAs: (value: string) =>
                value ? value.toString().trim() : "",
            })}
          />

          <InputText
            label="Identificación"
            className={christmasBonusInputClassName}
            labelClassName={christmasBonusLabelClassName}
            placeholder="Ej. 001-010190-0001A"
            error={errors.identification_number?.message}
            {...identificationField}
          />

          {showBranchFilter && (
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
                  labelClassName={christmasBonusLabelClassName}
                  valueClassName={christmasBonusLabelClassName}
                  className={christmasBonusDropdownClassName}
                />
              )}
            />
          )}

          <Controller
            name="period_end_year"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Ciclo"
                appearance="dark"
                placeholder="Seleccione un ciclo"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={advanceCycleOptions}
                labelClassName={christmasBonusLabelClassName}
                valueClassName={christmasBonusLabelClassName}
                className={christmasBonusDropdownClassName}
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
                options={CHRISTMAS_BONUS_ADVANCE_STATUS_FILTER_OPTIONS}
                labelClassName={christmasBonusLabelClassName}
                valueClassName={christmasBonusLabelClassName}
                className={christmasBonusDropdownClassName}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3">
          <Button
            type="submit"
            size="giant"
            disabled={!isDirty}
            className={christmasBonusPrimaryButtonClassName}
            label="Aplicar filtros"
          />

          <Button
            type="button"
            size="giant"
            className={christmasBonusSecondaryButtonClassName}
            label="Limpiar filtros"
            onClick={handleClear}
          />
        </div>
      </form>
    </div>
  );
};
