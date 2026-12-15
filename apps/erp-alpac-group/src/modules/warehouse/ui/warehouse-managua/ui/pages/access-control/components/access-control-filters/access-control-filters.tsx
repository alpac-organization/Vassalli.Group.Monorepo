import { DatePicker, Dropdown, InputText, SectionHeader } from "@alpac/design-system";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import type { AccessControlFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/types/movement.types";
import type { AccessControlFiltersProps } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-filters/types/access-control.types";
import {
  buildFiltersPayload,
  DOCUMENT_TYPE_OPTIONS,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-filters/utils/utils";
import {
  inputClassName,
  labelClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/access-control-filters/utils/styles";

const EMPTY_FILTERS: AccessControlFilters = {
  date: "",
  document_number: "",
  document_type: "",
  vehicle_plate_number: "",
  container_number: "",
  reception_code: "",
};

export function AccessControlFiltersBar({
  onApply,
  onClear,
  defaultValues = EMPTY_FILTERS,
}: AccessControlFiltersProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
  } = useForm<AccessControlFilters>({
    defaultValues,
    mode: "onSubmit",
  });

  const handleClear = () => {
    reset(EMPTY_FILTERS);
    onClear();
  };
  
  return (
    <div className="flex flex-col gap-4">
      
      <div className="flex justify-between items-center">
        <SectionHeader
          title="Filtros"
          subtitle="Filtra por tipo de documento, número de placa, número de contenedor."
        />
      </div>

      <form
        onSubmit={handleSubmit((values) => {
          onApply(buildFiltersPayload(values));
        })}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4 items-end"
      >
        <div className="flex flex-col min-w-0">
          <InputText
            label="Código de recepción"
            className={inputClassName}
            labelClassName={labelClassName}
            type="text"
            placeholder="Buscar por código..."
            errorVariant="tooltip"
            {...register("reception_code")}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <InputText
            label="Número de placa"
            className={inputClassName}
            labelClassName={labelClassName}
            type="text"
            placeholder="Buscar por placa..."
            errorVariant="tooltip"
            {...register("vehicle_plate_number")}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <InputText
            label="Número de contenedor"
            className={inputClassName}
            labelClassName={labelClassName}
            type="text"
            placeholder="Buscar por contenedor..."
            errorVariant="tooltip"
            {...register("container_number")}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <Controller
            name="document_type"
            control={control}
            render={({ field }) => (
              <Dropdown
                appearance="dark"
                label="Tipo de documento"
                placeholder="Todos"
                options={DOCUMENT_TYPE_OPTIONS}
                value={field.value || undefined}
                onChange={(value) => {
                  const raw =
                    typeof value === "object" && value !== null && "value" in value
                      ? String((value as { value: unknown }).value)
                      : String(value ?? "");
                  field.onChange(raw);
                }}
                labelClassName={labelClassName}
                className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
              />
            )}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="Fecha"
                labelAbove
                format="DD/MM/YYYY"
                value={field.value ? dayjs(field.value) : null}
                onChange={(value) => {
                  field.onChange(
                    value && dayjs(value).isValid()
                      ? dayjs(value).format("YYYY-MM-DD")
                      : "",
                  );
                }}
                className={inputClassName}
                slotProps={{
                  popper: {
                    disablePortal: false,
                    sx: { zIndex: 2000 },
                  },
                }}
              />
            )}
          />
        </div>

        <FilterActions onClear={handleClear} />
      </form>
    </div>
  );
}
