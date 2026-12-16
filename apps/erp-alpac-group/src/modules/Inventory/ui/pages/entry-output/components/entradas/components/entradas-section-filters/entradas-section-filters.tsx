import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Dropdown, InputText } from "@alpac/design-system";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { EntryStatus } from "@app/core/enums/entry-status.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import { DEFAULT_ENTRADAS_FILTERS } from "../../entradas.types";
import type { EntradasFilters } from "../../entradas.types";
import type { EntradasSectionFiltersProps } from "./entradas-section-filters.types";
import type { Option } from "@alpac/design-system";
import type { EntryStatus as EntryStatusEnum } from "@app/core/enums/entry-status.enum";

const ENTRY_STATUS_OPTIONS: Option[] = [
  { value: "", label: "Todos" },
  ...(Object.keys(EntryStatus) as EntryStatusEnum[]).map((status) => ({
    value: status,
    label: EntryStatus[status].label,
  })),
];

export const EntradasSectionFilters = function (props: EntradasSectionFiltersProps) {
  const { companyId, moduleCode, role } = useUserStore();
  const isAdministrator = role === RoleEnum.ADMINISTRATOR;
  const isManager = role === RoleEnum.MANAGER;
  const canFilterByArea = isAdministrator || isManager;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    register,
  } = useForm<EntradasFilters>({
    defaultValues: props.filters,
  });

  const watchedValues = useWatch({ control });

  const { GetBranchesQuery } = useCompanies({
    company_id: isAdministrator ? companyId : "",
  });

  const { GetAreasByCompany } = useAreas(
    {
      company_id: companyId,
      module_code: moduleCode,
      only_operational: true,
    },
    { enabled: canFilterByArea },
  );

  const branchOptions = useMemo<Option[]>(
    () => [
      { value: "", label: "Todas" },
      ...(GetBranchesQuery.data ?? []).map((branch) => ({
        value: branch.branch_id,
        label: branch.branch_name,
      })),
    ],
    [GetBranchesQuery.data],
  );

  const areaOptions = useMemo<Option[]>(
    () =>
      (GetAreasByCompany.data ?? [])
        .filter((area) => area.is_operational !== false)
        .map((area) => ({
          value: area.work_area_id,
          label: area.work_area_name,
        })),
    [GetAreasByCompany.data],
  );

  useEffect(() => {
    reset(props.filters);
  }, [props.filters, reset]);

  const applyValues = (values: EntradasFilters) => {
    const sanitizedValues: EntradasFilters = {
      ...values,
      branch_id: isAdministrator ? values.branch_id || undefined : undefined,
      work_area_id: canFilterByArea ? values.work_area_id || undefined : undefined,
    };

    props.onApply(sanitizedValues);
    reset(sanitizedValues);
  };

  const handleFormSubmit = (event?: React.FormEvent<HTMLFormElement>) => {
    if (event) {
      void handleSubmit(applyValues)(event);
      return;
    }
    applyValues(getValues());
  };

  const handleClear = () => {
    reset(DEFAULT_ENTRADAS_FILTERS);
    setValue("branch_id", undefined, { shouldDirty: false });
    setValue("work_area_id", undefined, { shouldDirty: false });
    setValue("entry_code", "", { shouldDirty: false });
    setValue("purchase_request_code", "", { shouldDirty: false });
    setValue("entry_status", null, { shouldDirty: false });
    props.onClear();
  };

  const clearBranch = () => {
    setValue("branch_id", undefined);
    applyValues({ ...getValues(), branch_id: undefined });
  };

  const selectedBranchLabel = watchedValues.branch_id
    ? branchOptions.find((opt) => opt.value === watchedValues.branch_id)?.label
    : null;

  const filterItems: FilterBarItem[] = [
    {
      id: "entry_code",
      content: (
        <InputText
          label="Código de entrada"
          placeholder="IE-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("entry_code", {
            setValueAs: (value: string) => value?.toUpperCase() ?? "",
            onChange: (event) => {
              event.target.value = event.target.value.toUpperCase();
            },
          })}
        />
      ),
    },
    {
      id: "purchase_request_code",
      content: (
        <InputText
          label="Código de solicitud de compra"
          placeholder="PR-ALP-MGA-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("purchase_request_code", {
            setValueAs: (value: string) => value?.toUpperCase() ?? "",
            onChange: (event) => {
              event.target.value = event.target.value.toUpperCase();
            },
          })}
        />
      ),
    },
    {
      id: "entry_status",
      content: (
        <Controller
          name="entry_status"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Estado de la entrada"
              value={field.value ?? ""}
              options={ENTRY_STATUS_OPTIONS}
              onChange={(value) =>
                field.onChange(
                  value ? (String(value) as EntryStatusEnum) : null,
                )
              }
              placeholder="Todos"
              appearance="dark"
              labelClassName={labelClassName}
              className={dropdownClassName}
            />
          )}
        />
      ),
    },
    ...(canFilterByArea
      ? [
          {
            id: "work_area_id",
            content: (
              <Controller
                name="work_area_id"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    isLoading={
                      GetAreasByCompany.isPending || GetAreasByCompany.isFetching
                    }
                    label="Área de trabajo"
                    value={field.value ?? ""}
                    options={areaOptions}
                    onChange={(value) =>
                      field.onChange(value ? String(value) : undefined)
                    }
                    placeholder="Seleccione un área"
                    appearance="dark"
                    labelClassName={labelClassName}
                    className={dropdownClassName}
                  />
                )}
              />
            ),
          },
        ]
      : []),
    ...(isAdministrator
      ? [
          {
            id: "branch_id",
            activeLabel: selectedBranchLabel
              ? `Sucursal: ${selectedBranchLabel}`
              : null,
            onClear: clearBranch,
            content: (
              <Controller
                name="branch_id"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    isLoading={
                      GetBranchesQuery.isPending || GetBranchesQuery.isFetching
                    }
                    label="Sucursal"
                    value={field.value ?? ""}
                    options={branchOptions}
                    onChange={(value) =>
                      field.onChange(value ? String(value) : undefined)
                    }
                    placeholder="Todas"
                    appearance="dark"
                    labelClassName={labelClassName}
                    className={dropdownClassName}
                  />
                )}
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <FilterBar
      headerTitle="Filtros de búsqueda"
      headerSubtitle="Utiliza los filtros de búsqueda para una búsqueda más rápida."
      items={filterItems}
      onSubmit={handleFormSubmit}
      onClear={handleClear}
      onClearAdvanced={clearBranch}
      shortcutsDisabled={props.shortcutsDisabled}
      modalTitle="Más filtros de entradas"
      modalDescription="Selecciona criterios adicionales para filtrar las entradas de inventario."
    />
  );
};
