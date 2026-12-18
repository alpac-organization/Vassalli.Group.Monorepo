import { Button, Dropdown, InputText } from "@alpac/design-system";
import type {
  SettlementsFilterFormValues,
  SettlementsFiltersProps,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import {
  SETTLEMENTS_DEFAULT_FILTERS,
  CHRISTMAS_BONUS_SETTLEMENT_STATUS_FILTER_OPTIONS,
  CHRISTMAS_BONUS_SETTLEMENT_TYPE_FILTER_OPTIONS,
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

export const SettlementsFilters = ({
  onApply,
  onClear,
  showBranchFilter = false,
}: SettlementsFiltersProps) => {
  const { branchOptions, cycleOptions } = useChristmasBonusFilterOptions();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isDirty, errors },
  } = useForm<SettlementsFilterFormValues>({
    mode: "onChange",
    defaultValues: SETTLEMENTS_DEFAULT_FILTERS,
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

  const onSubmit: SubmitHandler<SettlementsFilterFormValues> = (values) => {
    onApply(values);
  };

  const handleClear = () => {
    reset(SETTLEMENTS_DEFAULT_FILTERS);
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-center">
        <h3 className="m-0! p-0!">Filtros</h3>
        <small className="text-gray-500 dark:text-gray-300">
          {showBranchFilter
            ? "Filtra liquidaciones por nombre, identificación, sucursal, ciclo, tipo o estado"
            : "Filtra liquidaciones por nombre, identificación, ciclo, tipo o estado"}
        </small>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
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
                placeholder="Todos los ciclos"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={cycleOptions}
                labelClassName={christmasBonusLabelClassName}
                valueClassName={christmasBonusLabelClassName}
                className={christmasBonusDropdownClassName}
              />
            )}
          />

          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Tipo"
                appearance="dark"
                placeholder="Todos los tipos"
                value={field.value}
                onChange={(value) => field.onChange(value)}
                options={CHRISTMAS_BONUS_SETTLEMENT_TYPE_FILTER_OPTIONS}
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
                options={CHRISTMAS_BONUS_SETTLEMENT_STATUS_FILTER_OPTIONS}
                labelClassName={christmasBonusLabelClassName}
                valueClassName={christmasBonusLabelClassName}
                className={christmasBonusDropdownClassName}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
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
