import { InputText, Dropdown, Button } from "@alpac/design-system";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { useCallback, useMemo, memo } from "react";
import { useJobPositions } from "@app/modules/admin/ui/hooks/job-positions/useJobPositions";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import type { PayrollCollaboratorFilterFields } from "./payroll-filtersbar.types";

type PayrollFiltersBarProps = {
  onApply: (filters: PayrollCollaboratorFilterFields) => void;
  onClear: () => void;
};

const defaultFormValues: PayrollCollaboratorFilterFields = {
  identification_number: "",
  full_name: "",
  work_area: "",
  job_position: "",
};

function PayrollFiltersBar({
  onApply,
  onClear,
}: PayrollFiltersBarProps) {
  const { companyId, moduleCode } = useUserStore();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<PayrollCollaboratorFilterFields>({
    defaultValues: defaultFormValues,
  });

  const { GetAreasByCompany: areasQuery } = useAreas({
    company_id: companyId ?? "",
    module_code: moduleCode,
  });
  const { GetJobPositionsByCompany: jobPositionsQuery } = useJobPositions({
    company_id: companyId,
    module_code: moduleCode,
  });

  const { data: jobPositions = [] } = jobPositionsQuery;
  const optionsAreas = useMemo(
    () =>
      (areasQuery.data ?? []).map((area) => ({
        label: area.work_area_name,
        value: area.work_area_id,
      })),
    [areasQuery.data],
  );
  const optionsJobPositions = useMemo(
    () =>
      jobPositions.map((p) => ({
        value: p.job_position_id,
        label: p.job_position_name,
      })),
    [jobPositions],
  );
  const onSubmit: SubmitHandler<PayrollCollaboratorFilterFields> = (data) => {
    onApply(data);
  };

  const handleClearFilters = useCallback(() => {
    reset(defaultFormValues);
    onClear();
  }, [reset, onClear]);

  return (
    <div>
      <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
        <div className="flex flex-col justify-center">
          <h3 className="p-0! m-0!">Filtros</h3>
          <small className="text-gray-500 dark:text-gray-300 pb-4 ">
            Aqui puedes filtrar los colaboradores por identificación, nombre
            completo, área de trabajo y posición de trabajo.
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
              setValueAs: (value: string) => (value ? value.trim() : ""),
              required: false,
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
            error={errors.identification_number?.message}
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
                  options={optionsAreas ?? []}
                />
              );
            }}
          />
        </div>

        <div className="flex flex-col">
          <Controller
            name="job_position"
            control={control}
            rules={{
              required: false,
            }}
            render={({ field }) => {
              return (
                <Dropdown
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  label="Posición"
                  placeholder="Seleccione una posición de trabajo"
                  appearance="dark"
                  labelClassName="text-black! dark:text-white!"
                  valueClassName="text-black! dark:text-white!"
                  className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                  options={optionsJobPositions ?? []}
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
            disabled={!isValid || !isDirty}
          />
        </div>

        <div className="flex flex-col sm:col-span-2 lg:col-span-1">
          <Button
            type="button"
            size="giant"
            className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            label="Limpiar filtros"
            onClick={handleClearFilters}
          />
        </div>
      </form>
    </div>
  );
}

export default memo(PayrollFiltersBar);
