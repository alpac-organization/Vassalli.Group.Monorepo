import { Dropdown, InputText } from "@alpac/design-system";
import { useMemo, useState, type FormEvent } from "react";
import {
  ManagementReviewStatus,
  ManagementReviewStatusOptions,
  type managementReviewStatusType,
} from "@app/modules/management/domain/enum/management-review-status";
import {
  PriorityLevelOptions,
  type PriorityLevelType,
} from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import {
  PurchaseRequestTypeOptions,
  type PurchaseRequestType,
} from "@app/modules/purchasing/domain/enums/purchase-request.enum";
import type { AnalyzedQuotesFiltersProps } from "@app/modules/management/ui/pages/analyzed-quotes/components/analyzed-quotes-filters/analyzed-quotes-filters.types";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/management/ui/pages/analyzed-quotes/components/analyzed-quotes-filters/utils/styles";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";

const resolveOptionValue = <T extends string>(
  options: ReadonlyArray<{ value: T }>,
  value: string | number,
  fallback: T,
): T | "" => {
  if (value === "" || value == null) return "";
  return options.find((option) => option.value === value)?.value ?? fallback;
};

export function AnalyzedQuotesFilters({
  onApply,
  onClear,
}: AnalyzedQuotesFiltersProps) {
  const { companyId, moduleCode } = useUserStore();
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedPriorityLevel, setSelectedPriorityLevel] = useState<string>("");
  const [selectedRequestType, setSelectedRequestType] = useState<string>("");
  const [selectedAreaId, setSelectedAreaId] = useState<string>("");
  const [selectedBranchId, setSelectedBranchId] = useState<string>("");

  const { GetAreasByCompany } = useAreas({
    company_id: companyId ?? "",
    module_code: moduleCode ?? "",
  });
  const { GetBranchesQuery } = useCompanies({ company_id: companyId });

  const areaOptions = useMemo(
    () =>
      (GetAreasByCompany.data ?? []).map((area) => ({
        label: area.work_area_name,
        value: area.work_area_id,
      })),
    [GetAreasByCompany.data],
  );

  const branchOptions = useMemo(
    () =>
      (GetBranchesQuery.data ?? []).map((branch) => ({
        label: branch.branch_name,
        value: branch.branch_id,
      })),
    [GetBranchesQuery.data],
  );

  const priorityLevelOptions = useMemo(
    () =>
      PriorityLevelOptions.map((priority) => ({
        label: priority.label,
        value: priority.textValue,
      })),
    [],
  );

  const requestTypeOptions = useMemo(
    () =>
      PurchaseRequestTypeOptions.map((requestType) => ({
        label: requestType.label,
        value: requestType.textValue,
      })),
    [],
  );

  const applyValues = (overrides?: {
    area_id?: string;
    branch_id?: string;
  }) => {
    onApply({
      code: selectedCode.trim(),
      status: (selectedStatus || "") as managementReviewStatusType | "",
      priority_level: (selectedPriorityLevel || "") as PriorityLevelType | "",
      request_type: (selectedRequestType || "") as PurchaseRequestType | "",
      area_id: overrides?.area_id !== undefined ? overrides.area_id : selectedAreaId,
      branch_id: overrides?.branch_id !== undefined ? overrides.branch_id : selectedBranchId,
    });
  };

  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    applyValues();
  };

  const handleClear = () => {
    setSelectedCode("");
    setSelectedStatus("");
    setSelectedPriorityLevel("");
    setSelectedRequestType("");
    setSelectedAreaId("");
    setSelectedBranchId("");
    onClear();
  };

  const handleClearAdvanced = () => {
    setSelectedAreaId("");
    setSelectedBranchId("");
    applyValues({ area_id: "", branch_id: "" });
  };

  const selectedAreaLabel = areaOptions.find(
    (option) => option.value === selectedAreaId,
  )?.label;

  const selectedBranchLabel = branchOptions.find(
    (option) => option.value === selectedBranchId,
  )?.label;

  const filterItems: FilterBarItem[] = [
    {
      id: "code",
      content: (
        <InputText
          label="Código de solicitud"
          placeholder="Ej. REQ-2026-00142"
          value={selectedCode}
          onChange={(event) => setSelectedCode(event.target.value)}
          labelClassName={labelClassName}
          className={`${inputClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
    {
      id: "status",
      content: (
        <Dropdown
          appearance="dark"
          label="Estado de la revisión"
          placeholder="Seleccione un estado de revisión"
          options={ManagementReviewStatusOptions}
          value={selectedStatus}
          onChange={(value) =>
            setSelectedStatus(
              resolveOptionValue(
                ManagementReviewStatusOptions,
                value,
                ManagementReviewStatus.Pending.textValue,
              ),
            )
          }
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={`${dropdownClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
    {
      id: "priority_level",
      content: (
        <Dropdown
          appearance="dark"
          label="Nivel de prioridad"
          placeholder="Seleccione una prioridad"
          options={priorityLevelOptions}
          value={selectedPriorityLevel}
          onChange={(value) =>
            setSelectedPriorityLevel(
              resolveOptionValue(
                priorityLevelOptions,
                value,
                priorityLevelOptions[0].value,
              ),
            )
          }
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={`${dropdownClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
    {
      id: "request_type",
      content: (
        <Dropdown
          appearance="dark"
          label="Tipo de solicitud"
          placeholder="Seleccione un tipo"
          options={requestTypeOptions}
          value={selectedRequestType}
          onChange={(value) =>
            setSelectedRequestType(
              resolveOptionValue(
                requestTypeOptions,
                value,
                requestTypeOptions[0].value,
              ),
            )
          }
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={`${dropdownClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
    {
      id: "area_id",
      activeLabel: selectedAreaLabel ? `Área: ${selectedAreaLabel}` : undefined,
      onClear: () => {
        setSelectedAreaId("");
        applyValues({ area_id: "" });
      },
      content: (
        <Dropdown
          appearance="dark"
          label="Área"
          placeholder="Seleccione un área"
          options={areaOptions}
          value={selectedAreaId}
          onChange={(value) => setSelectedAreaId(String(value ?? ""))}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={`${dropdownClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
    {
      id: "branch_id",
      activeLabel: selectedBranchLabel
        ? `Sucursal: ${selectedBranchLabel}`
        : undefined,
      onClear: () => {
        setSelectedBranchId("");
        applyValues({ branch_id: "" });
      },
      content: (
        <Dropdown
          appearance="dark"
          label="Sucursal"
          placeholder="Seleccione una sucursal"
          options={branchOptions}
          value={selectedBranchId}
          onChange={(value) => setSelectedBranchId(String(value ?? ""))}
          labelClassName={labelClassName}
          valueClassName={labelClassName}
          className={`${dropdownClassName} h-[42px]! sm:h-[46px]!`}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 pt-2 border-t border-slate-200 dark:border-neutral-700">
      <FilterBar
        headerTitle="Filtros"
        headerSubtitle="Filtra las cotizaciones analizadas por código, estado, prioridad, tipo, área y sucursal."
        items={filterItems}
        onSubmit={handleSubmit}
        onClear={handleClear}
        onClearAdvanced={handleClearAdvanced}
        modalTitle="Más filtros de cotizaciones analizadas"
        modalDescription="Filtra también por área solicitante y sucursal."
      />
    </div>
  );
}
