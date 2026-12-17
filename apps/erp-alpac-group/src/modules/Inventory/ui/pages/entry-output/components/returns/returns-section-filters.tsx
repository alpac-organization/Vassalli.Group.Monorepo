import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Dropdown, InputText } from "@alpac/design-system";
import type { Option } from "@alpac/design-system";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";

import { RoleEnum } from "@app/core/enums/role.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import {
  DEFAULT_RETURNS_FILTERS,
  RETURN_REASON_OPTIONS,
  RETURNS_STATUS_TABS,
  type ReturnsFiltersValues,
} from "./returns.constants";

import type {
  InventoryReturnReason,
  InventoryReturnStatus,
} from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";

const STATUS_FILTER_OPTIONS: Option[] = RETURNS_STATUS_TABS.map((item) => ({
  value: item.id,
  label: item.label,
}));

const REASON_FILTER_OPTIONS: Option[] = [
  { value: "", label: "Todos" },
  ...RETURN_REASON_OPTIONS.map((item) => ({
    value: item.value,
    label: item.label,
  })),
];

export interface ReturnsSectionFiltersProps {
  filters: ReturnsFiltersValues;
  onApply: (filters: ReturnsFiltersValues) => void;
  onClear: () => void;
  shortcutsDisabled?: boolean;
}

export const ReturnsSectionFilters = function ({
  filters,
  onApply,
  onClear,
  shortcutsDisabled = false,
}: ReturnsSectionFiltersProps) {
  const { companyId, moduleCode, role } = useUserStore();
  const isAdministrator = role === RoleEnum.ADMINISTRATOR;
  const isManager = role === RoleEnum.MANAGER;
  const canFilterByArea = isAdministrator || isManager;

  const { control, handleSubmit, reset, setValue, getValues, register } =
    useForm<ReturnsFiltersValues>({
      defaultValues: filters,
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
    reset(filters);
  }, [filters, reset]);

  const applyValues = (values: ReturnsFiltersValues) => {
    const sanitized: ReturnsFiltersValues = {
      branch_id: isAdministrator ? values.branch_id || undefined : undefined,
      work_area_id: canFilterByArea ? values.work_area_id || undefined : undefined,
      code: values.code.trim(),
      output_code: values.output_code.trim(),
      reason: values.reason || "",
      status: values.status || "",
    };
    onApply(sanitized);
    reset(sanitized);
  };

  const handleFormSubmit = (event?: React.FormEvent<HTMLFormElement>) => {
    if (event) {
      void handleSubmit(applyValues)(event);
      return;
    }
    applyValues(getValues());
  };

  const handleClear = () => {
    reset(DEFAULT_RETURNS_FILTERS);
    onClear();
  };

  const handleClearAdvanced = () => {
    setValue("branch_id", undefined);
    setValue("work_area_id", undefined);
    applyValues({
      ...getValues(),
      branch_id: undefined,
      work_area_id: undefined,
    });
  };

  const clearSingleField = (field: "branch_id" | "work_area_id") => {
    setValue(field, undefined);
    applyValues({ ...getValues(), [field]: undefined });
  };

  const selectedAreaLabel = watchedValues.work_area_id
    ? areaOptions.find((opt) => opt.value === watchedValues.work_area_id)?.label
    : null;
  const selectedBranchLabel = watchedValues.branch_id
    ? branchOptions.find((opt) => opt.value === watchedValues.branch_id)?.label
    : null;

  const filterItems: FilterBarItem[] = [
    {
      id: "code",
      content: (
        <InputText
          label="Código de devolución"
          placeholder="Ej. DEV-ALP-CTO-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("code")}
        />
      ),
    },
    {
      id: "output_code",
      content: (
        <InputText
          label="Código de salida"
          placeholder="Ej. SAL-ALP-CTO-001"
          className={inputClassName}
          labelClassName={labelClassName}
          {...register("output_code")}
        />
      ),
    },
    {
      id: "reason",
      content: (
        <Controller
          name="reason"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Motivo"
              value={field.value ?? ""}
              options={REASON_FILTER_OPTIONS}
              onChange={(value) =>
                field.onChange(
                  (value ? String(value) : "") as InventoryReturnReason | "",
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
    {
      id: "status",
      content: (
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Dropdown
              label="Estado"
              value={field.value ?? ""}
              options={STATUS_FILTER_OPTIONS}
              onChange={(value) =>
                field.onChange(
                  (value ? String(value) : "") as InventoryReturnStatus | "",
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
            activeLabel: selectedAreaLabel ? `Área: ${selectedAreaLabel}` : null,
            onClear: () => clearSingleField("work_area_id"),
            content: (
              <Controller
                name="work_area_id"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    isLoading={
                      GetAreasByCompany.isPending || GetAreasByCompany.isFetching
                    }
                    label="Área"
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
            onClear: () => clearSingleField("branch_id"),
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
      headerSubtitle="Filtra las devoluciones por código, salida de origen, motivo, estado, área o sucursal."
      items={filterItems}
      onSubmit={handleFormSubmit}
      onClear={handleClear}
      onClearAdvanced={handleClearAdvanced}
      shortcutsDisabled={shortcutsDisabled}
      modalTitle="Más filtros de devoluciones"
      modalDescription="Filtra adicionalmente por área operativa o sucursal."
    />
  );
};
