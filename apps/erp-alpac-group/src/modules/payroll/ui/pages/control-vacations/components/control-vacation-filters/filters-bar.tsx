import { InputText, Dropdown, Button } from "@alpac/design-system";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { useCallback, useEffect } from "react";
import { useCatalog } from "@app/modules/catalog/ui/hooks/useCatalog";
import { useBranchFilterOptions } from "@app/modules/payroll/ui/hooks/useBranchFilterOptions";
import { CatalogEnum } from "@app/core/enums/catalog.enum";
import { mapCatalogToOptions } from "@app/shared/utils/catalog.utils";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { ControlVacationFiltersBarProps } from "./types/control-vacation-filter-bar";

type VacationFilterFields = {
  full_name: string;
  identification_number: string;
  branch_id: string;
  work_area: number;
};

const defaultFormValues: VacationFilterFields = {
  full_name: "",
  identification_number: "",
  branch_id: "",
  work_area: 0,
};

export function ControlVacationFiltersBar({
  selectedBranch,
  onApply,
  onClear,
  isApplyingFilters = false,
}: ControlVacationFiltersBarProps) {
  const { companyId } = useUserStore();
  const { branchOptions } = useBranchFilterOptions(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<VacationFilterFields>({
    mode: "onChange",
    defaultValues: {
      ...defaultFormValues,
      branch_id: selectedBranch ?? "",
    },
  });

  useEffect(() => {
    reset({
      ...getValues(),
      branch_id: selectedBranch ?? "",
    });
  }, [selectedBranch, reset, getValues]);

  const { GetCatalogListQuery: workAreasQuery } = useCatalog({
    company_id: companyId,
    catalog_type_id: CatalogEnum.WORK_AREAS,
  });

  const { data: workAreas = [] } = workAreasQuery;
  const optionsWorkAreas = mapCatalogToOptions(workAreas);

  const onSubmit: SubmitHandler<VacationFilterFields> = (data) => {
    onApply({
      full_name: data.full_name?.trim() || undefined,
      identification_number: data.identification_number,
      branch_id: data.branch_id || undefined,
      work_area_id: data.work_area || undefined,
    });
  };

  const handleClearFilters = useCallback(() => {
    reset({
      ...defaultFormValues,
      branch_id: selectedBranch ?? "",
    });
    onClear();
  }, [reset, onClear, selectedBranch]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-t border-t-slate-600 pt-4 dark:border-t-neutral-600">
        <div className="flex flex-col justify-center">
          <h3 className="p-0! m-0!">Filtros</h3>
          <small className="text-gray-500 dark:text-gray-300">
            Elija filtros y aplique para cargar. Limpiar deja los campos vacíos.
          </small>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end"
      >
        <div className="flex flex-col">
          <InputText
            label="Nombre completo"
            className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-white"
            labelClassName="text-black! dark:text-white!"
            type="text"
            placeholder="Ingrese el nombre"
            {...register("full_name", {
              required: false,
              setValueAs: (value: string) =>
                value ? value.toString().trim() : "",
            })}
            error={errors.full_name?.message}
          />
        </div>

        <div className="flex flex-col">
          <InputText
            label="Identificación"
            className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-white"
            labelClassName="text-black! dark:text-white!"
            type="text"
            placeholder="Ingrese la identificación"
            {...register("identification_number", {
              setValueAs: (value: string) =>
                value ? value.toString().replace(/-/g, "").toUpperCase() : "",
              required: false,
              onChange: (e) => {
                e.target.value = formatIdentificationNumber(e.target.value);
              },
            })}
          />
        </div>

        <div className="flex flex-col">
          <Controller
            name="branch_id"
            control={control}
            render={({ field }) => (
              <Dropdown
                value={field.value}
                onChange={(value) => field.onChange(value)}
                label="Sucursal"
                placeholder="Seleccione una sucursal"
                appearance="dark"
                labelClassName="text-black! dark:text-white!"
                valueClassName="text-black! dark:text-white!"
                className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                options={branchOptions}
              />
            )}
          />
        </div>

        <div className="flex flex-col">
          <Controller
            name="work_area"
            control={control}
            rules={{
              required: false,
            }}
            render={({ field }) => {
              return (
                <Dropdown
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  label="Área de trabajo"
                  placeholder="Seleccione un área de trabajo"
                  appearance="dark"
                  labelClassName="text-black! dark:text-white!"
                  valueClassName="text-black! dark:text-white!"
                  className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                  options={optionsWorkAreas ?? []}
                />
              );
            }}
          />
        </div>

        <div className="flex flex-col">
          <Button
            type="submit"
            size="giant"
            className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            label="Aplicar filtros"
            isLoading={isApplyingFilters}
            disabled={isApplyingFilters}
          />
        </div>

        <div className="flex flex-col">
          <Button
            type="button"
            size="giant"
            className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            label="Limpiar filtros"
            onClick={handleClearFilters}
            disabled={isApplyingFilters}
          />
        </div>
      </form>
    </div>
  );
}
