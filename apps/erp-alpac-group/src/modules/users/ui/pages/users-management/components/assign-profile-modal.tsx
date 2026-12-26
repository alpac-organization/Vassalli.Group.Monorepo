import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  Alert,
  Badges,
  Button,
  Checkbox,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { Plus, Save, Search, Trash2, X } from "lucide-react";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useUsersCatalogs } from "@app/modules/users/ui/hooks/useUsersManagement";
import type {
  UserCatalogModuleItem,
  UserManagementCatalogs,
  UserManagementListItem,
  UserModuleRoleInput,
  UserProfileDetail,
} from "@app/modules/users/domain/api-contract/users.types";
import { USER_BADGE_COLORS } from "@app/modules/users/ui/utils/user-status.variants";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";
import { SelectModuleModal } from "./select-module-modal";

const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

export interface AssignProfileSubmitValues {
  target_company_id: string;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
  is_active: boolean;
  modules_with_access: UserModuleRoleInput[];
}

export interface AssignProfileModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  user: UserManagementListItem | null;
  profile?: UserProfileDetail | null;
  existingCompanyIds?: string[];
  defaultTargetCompanyId?: string;
  lockTargetCompany?: boolean;
  catalogs?: UserManagementCatalogs;
  isSaving?: boolean;
  onClose: () => void;
  onSubmit: (values: AssignProfileSubmitValues) => void;
}

interface AssignProfileFormFields {
  target_company_id: string;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
  is_active: boolean;
}

export function AssignProfileModal({
  isOpen,
  mode,
  user,
  profile,
  existingCompanyIds = [],
  defaultTargetCompanyId,
  lockTargetCompany = false,
  catalogs,
  isSaving = false,
  onClose,
  onSubmit,
}: AssignProfileModalProps) {
  const { companyId, moduleCode } = useUserStore();
  const [modulesWithAccess, setModulesWithAccess] = useState<
    UserModuleRoleInput[]
  >([]);
  const [selectedModuleCode, setSelectedModuleCode] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [isSelectModuleOpen, setIsSelectModuleOpen] = useState(false);
  const [modulesError, setModulesError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AssignProfileFormFields>({
    mode: "onChange",
    defaultValues: {
      target_company_id: "",
      branch_id: "",
      area_id: "",
      cost_center_id: "",
      is_active: true,
    },
  });

  const targetCompanyId = useWatch({ control, name: "target_company_id" });
  const selectedBranchId = useWatch({ control, name: "branch_id" });
  const selectedAreaId = useWatch({ control, name: "area_id" });

  // Catálogos dinámicos por empresa seleccionada
  const targetCatalogsQuery = useUsersCatalogs(
    companyId,
    targetCompanyId || undefined,
    isOpen && Boolean(companyId) && Boolean(targetCompanyId),
  );
  const effectiveModules =
    targetCatalogsQuery.data?.modules ?? catalogs?.modules ?? [];
  const effectiveRoles =
    targetCatalogsQuery.data?.roles ?? catalogs?.roles ?? [];

  const isSameCompany = Boolean(targetCompanyId && companyId && targetCompanyId === companyId);

  // Solo llamar los endpoints de empresa directamente si es la empresa actual (evita 403 Company_Mismatch en otras empresas)
  const { GetCompaniesQuery, GetBranchesQuery } = useCompanies(
    isOpen && isSameCompany ? { company_id: targetCompanyId } : undefined,
  );

  const { GetAreasByCompany } = useAreas({
    company_id: isOpen && isSameCompany ? targetCompanyId : "",
    module_code: moduleCode,
  });

  const { GetCostCenters } = useCostCenters({
    getCostCentersPayload:
      isOpen && isSameCompany && moduleCode && selectedAreaId
        ? {
            company_id: targetCompanyId,
            module_code: moduleCode,
            area_id: selectedAreaId,
            branch_id: selectedBranchId || undefined,
          }
        : undefined,
  });

  useEffect(() => {
    if (!isOpen) return;
    setModulesError(null);
    setSelectedModuleCode("");
    setSelectedRoleId("");

    if (mode === "edit" && profile) {
      reset({
        target_company_id: profile.company_id,
        branch_id: profile.branch_id,
        area_id: profile.area_id,
        cost_center_id: profile.cost_center_id,
        is_active: profile.is_active,
      });
      setModulesWithAccess(
        (profile.modules ?? []).map((m) => ({
          module_code: m.module_code,
          role_id: m.role_id,
        })),
      );
    } else {
      reset({
        target_company_id: defaultTargetCompanyId ?? "",
        branch_id: "",
        area_id: "",
        cost_center_id: "",
        is_active: true,
      });
      setModulesWithAccess([]);
    }
  }, [isOpen, mode, profile, defaultTargetCompanyId, reset]);

  const existingCompanySet = useMemo(
    () => new Set(existingCompanyIds),
    [existingCompanyIds],
  );

  const companyOptions = useMemo(() => {
    const source =
      catalogs?.companies && catalogs.companies.length > 0
        ? catalogs.companies.map((c) => ({
            company_id: c.company_id,
            label: c.alias ? `${c.alias} · ${c.company_name}` : c.company_name,
          }))
        : (GetCompaniesQuery.data ?? []).map((c) => ({
            company_id: c.company_id,
            label: c.alias ? `${c.alias} · ${c.company_name}` : c.company_name,
          }));

    return source
      .filter((c) => mode === "edit" || !existingCompanySet.has(c.company_id))
      .map((c) => ({
        label: c.label,
        value: c.company_id,
      }));
  }, [catalogs?.companies, GetCompaniesQuery.data, mode, existingCompanySet]);

  const branchOptions = useMemo(() => {
    const fromCatalog = targetCatalogsQuery.data?.branches ?? [];
    if (fromCatalog.length > 0) {
      return fromCatalog.map((b) => ({
        label: b.branch_code
          ? `${b.branch_code} · ${b.branch_name}`
          : b.branch_name,
        value: b.branch_id,
      }));
    }
    return (GetBranchesQuery.data ?? []).map((b) => ({
      label: b.branch_name,
      value: b.branch_id,
    }));
  }, [targetCatalogsQuery.data?.branches, GetBranchesQuery.data]);

  const areaOptions = useMemo(() => {
    const fromCatalog = targetCatalogsQuery.data?.areas ?? [];
    if (fromCatalog.length > 0) {
      return fromCatalog.map((a) => ({
        label: a.work_area_name,
        value: a.work_area_id,
      }));
    }
    return (GetAreasByCompany.data ?? []).map((a) => ({
      label: a.work_area_name,
      value: a.work_area_id,
    }));
  }, [targetCatalogsQuery.data?.areas, GetAreasByCompany.data]);

  const costCenterOptions = useMemo(() => {
    if (!selectedAreaId) return [];

    const fromCatalog = (targetCatalogsQuery.data?.cost_centers ?? []).filter(
      (cc) => {
        if (cc.work_area_id && cc.work_area_id !== selectedAreaId) return false;
        if (selectedBranchId && cc.branch_id && cc.branch_id !== selectedBranchId)
          return false;
        return true;
      },
    );

    if (fromCatalog.length > 0) {
      return fromCatalog.map((cc) => ({
        label: cc.cost_center_name,
        value: cc.cost_center_id,
      }));
    }

    return (GetCostCenters.data ?? []).map((cc) => ({
      label: cc.cost_center_name,
      value: cc.cost_center_id,
    }));
  }, [
    selectedAreaId,
    selectedBranchId,
    targetCatalogsQuery.data?.cost_centers,
    GetCostCenters.data,
  ]);

  const assignedCodesList = useMemo(
    () => modulesWithAccess.map((m) => m.module_code),
    [modulesWithAccess],
  );

  const selectedModuleLabel = useMemo(() => {
    if (!selectedModuleCode) return "";
    const mod = effectiveModules.find((m) => m.code === selectedModuleCode);
    return mod ? `${mod.name} (${mod.code})` : selectedModuleCode;
  }, [effectiveModules, selectedModuleCode]);

  const roleOptions = useMemo(
    () =>
      effectiveRoles.map((r) => ({
        label: r.name,
        value: r.role_id,
      })),
    [effectiveRoles],
  );

  const moduleNameByCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of effectiveModules) {
      map.set(m.code, m.name);
    }
    for (const m of profile?.modules ?? []) {
      if (!map.has(m.module_code)) map.set(m.module_code, m.module_name);
    }
    return map;
  }, [effectiveModules, profile?.modules]);

  const roleNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of effectiveRoles) {
      map.set(r.role_id, r.name);
    }
    for (const m of profile?.modules ?? []) {
      if (!map.has(m.role_id)) map.set(m.role_id, m.role_name);
    }
    return map;
  }, [effectiveRoles, profile?.modules]);

  const handleModulePicked = (selected: UserCatalogModuleItem[]) => {
    const first = selected[0];
    if (first) {
      setSelectedModuleCode(first.code);
    }
  };

  const handleAddModule = () => {
    if (!selectedModuleCode || !selectedRoleId) return;
    setModulesWithAccess((prev) => [
      ...prev,
      { module_code: selectedModuleCode, role_id: selectedRoleId },
    ]);
    setSelectedModuleCode("");
    setSelectedRoleId("");
    setModulesError(null);
  };

  const handleRemoveModule = (code: string) => {
    setModulesWithAccess((prev) =>
      prev.filter((item) => item.module_code !== code),
    );
  };

  const onValidSubmit = (data: AssignProfileFormFields) => {
    if (modulesWithAccess.length === 0) {
      setModulesError("Asigne al menos un módulo con su rol al perfil.");
      return;
    }

    setModulesError(null);
    onSubmit({
      target_company_id: data.target_company_id,
      branch_id: data.branch_id,
      area_id: data.area_id,
      cost_center_id: data.cost_center_id,
      is_active: data.is_active,
      modules_with_access: modulesWithAccess,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="4xl"
      mobileFullScreen
      panelClassName="flex flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <form
        onSubmit={handleSubmit(onValidSubmit)}
        className="flex min-h-0 flex-1 flex-col"
        noValidate
      >
        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-5">
            <SectionHeader
              headerClassName="pr-10"
              title={
                mode === "create"
                  ? "Asignar perfil de empresa"
                  : `Editar perfil · ${profile?.company_alias || profile?.company_name || ""}`
              }
              subtitle={`Configura empresa, sucursal, área, centro de costo y accesos de ${user?.full_name || user?.user_name || "este usuario"}.`}
            />

            {modulesError ? (
              <Alert
                type="warning"
                title="Accesos requeridos"
                message={modulesError}
                onClose={() => setModulesError(null)}
              />
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                name="target_company_id"
                control={control}
                rules={{ required: "Seleccione una empresa." }}
                render={({ field }) => (
                  <Dropdown
                    label="Empresa *"
                    placeholder="Seleccionar empresa"
                    appearance="dark"
                    disabled={mode === "edit" || lockTargetCompany}
                    options={companyOptions}
                    value={field.value}
                    onChange={(val) => {
                      field.onChange(String(val ?? ""));
                      setValue("branch_id", "");
                      setValue("area_id", "");
                      setValue("cost_center_id", "");
                      setSelectedModuleCode("");
                      setModulesWithAccess([]);
                    }}
                    className={dropdownClassName}
                    labelClassName={labelClassName}
                    valueClassName={labelClassName}
                    error={errors.target_company_id?.message}
                  />
                )}
              />

              <Controller
                name="branch_id"
                control={control}
                rules={{ required: "Seleccione una sucursal." }}
                render={({ field }) => (
                  <Dropdown
                    label="Sucursal *"
                    placeholder={
                      !targetCompanyId
                        ? "Primero seleccione una empresa"
                        : "Seleccionar sucursal"
                    }
                    appearance="dark"
                    disabled={
                      !targetCompanyId ||
                      targetCatalogsQuery.isFetching ||
                      GetBranchesQuery.isFetching
                    }
                    isLoading={
                      Boolean(targetCompanyId) &&
                      (targetCatalogsQuery.isFetching ||
                        GetBranchesQuery.isFetching)
                    }
                    options={branchOptions}
                    value={field.value}
                    onChange={(val) => {
                      field.onChange(String(val ?? ""));
                      setValue("cost_center_id", "");
                    }}
                    className={dropdownClassName}
                    labelClassName={labelClassName}
                    valueClassName={labelClassName}
                    error={errors.branch_id?.message}
                  />
                )}
              />

              <Controller
                name="area_id"
                control={control}
                rules={{ required: "Seleccione un área." }}
                render={({ field }) => (
                  <Dropdown
                    label="Área *"
                    placeholder={
                      !targetCompanyId
                        ? "Primero seleccione una empresa"
                        : "Seleccionar área"
                    }
                    appearance="dark"
                    disabled={
                      !targetCompanyId ||
                      targetCatalogsQuery.isFetching ||
                      GetAreasByCompany.isFetching
                    }
                    isLoading={
                      Boolean(targetCompanyId) &&
                      (targetCatalogsQuery.isFetching ||
                        GetAreasByCompany.isFetching)
                    }
                    options={areaOptions}
                    value={field.value}
                    onChange={(val) => {
                      field.onChange(String(val ?? ""));
                      setValue("cost_center_id", "");
                    }}
                    className={dropdownClassName}
                    labelClassName={labelClassName}
                    valueClassName={labelClassName}
                    error={errors.area_id?.message}
                  />
                )}
              />

              <Controller
                name="cost_center_id"
                control={control}
                rules={{ required: "Seleccione un centro de costo." }}
                render={({ field }) => (
                  <Dropdown
                    label="Centro de costo *"
                    placeholder={
                      !selectedAreaId
                        ? "Primero seleccione un área"
                        : "Seleccionar centro de costo"
                    }
                    appearance="dark"
                    disabled={!selectedAreaId || GetCostCenters.isFetching}
                    isLoading={
                      Boolean(selectedAreaId) && GetCostCenters.isFetching
                    }
                    options={costCenterOptions}
                    value={field.value}
                    onChange={(val) => field.onChange(String(val ?? ""))}
                    className={dropdownClassName}
                    labelClassName={labelClassName}
                    valueClassName={labelClassName}
                    error={errors.cost_center_id?.message}
                  />
                )}
              />
            </div>

            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <Checkbox
                  name="profile-is-active"
                  checked={field.value}
                  onChange={(e) => field.onChange(Boolean(e.target.checked))}
                  label="Perfil activo en esta empresa"
                />
              )}
            />

            {/* Módulos y Roles */}
            <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-neutral-700">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Módulos y roles del perfil *
                </span>
                <Badges
                  color={USER_BADGE_COLORS.info}
                  label={`${modulesWithAccess.length} ${modulesWithAccess.length === 1 ? "módulo" : "módulos"}`}
                />
              </div>

              <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <div
                  className="cursor-pointer"
                  onClick={() => setIsSelectModuleOpen(true)}
                >
                  <InputText
                    label="Módulo"
                    placeholder="Seleccionar módulo..."
                    readOnly
                    icon={<Search size={16} />}
                    value={selectedModuleLabel}
                    className={`${inputClassName} cursor-pointer!`}
                    labelClassName={labelClassName}
                  />
                </div>

                <Dropdown
                  label="Rol"
                  placeholder="Seleccionar rol"
                  appearance="dark"
                  options={roleOptions}
                  value={selectedRoleId}
                  onChange={(val) => setSelectedRoleId(String(val ?? ""))}
                  className={dropdownClassName}
                  labelClassName={labelClassName}
                  valueClassName={labelClassName}
                />

                <Button
                  type="button"
                  size="giant"
                  label="Agregar"
                  icon={<Plus size={16} />}
                  disabled={!selectedModuleCode || !selectedRoleId}
                  onClick={handleAddModule}
                  className={primaryButtonClassName}
                />
              </div>

              <hr className="border-slate-200 dark:border-neutral-700" />

              {modulesWithAccess.length === 0 ? (
                <p className="m-0 rounded-lg border border-dashed border-slate-300 px-4 py-4 text-center text-xs text-slate-500 dark:border-neutral-600 dark:text-slate-400">
                  Aún no hay módulos asignados a este perfil. Agrega al menos uno arriba.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {modulesWithAccess.map((item) => (
                    <div
                      key={item.module_code}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-neutral-600 dark:bg-[#272b34]"
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="text-sm font-semibold text-slate-800 dark:text-white">
                          {moduleNameByCode.get(item.module_code) ??
                            item.module_code}
                        </span>
                        <Badges
                          label={roleNameById.get(item.role_id) ?? "Rol asignado"}
                          color={USER_BADGE_COLORS.info}
                        />
                      </div>

                      <Button
                        type="button"
                        size="small"
                        label="Quitar"
                        icon={<Trash2 size={14} />}
                        onClick={() => handleRemoveModule(item.module_code)}
                        className="rounded-md! bg-rose-500! text-xs! text-white! hover:bg-rose-600!"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <div className="mt-2 shrink-0 border-t border-slate-200 pt-3 sm:pt-4 dark:border-neutral-700 flex flex-col-reverse gap-2.5 sm:gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            icon={<X size={16} />}
            disabled={isSaving}
            onClick={onClose}
            className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
          />
          <Button
            type="submit"
            size="giant"
            label={mode === "create" ? "Asignar perfil" : "Guardar perfil"}
            icon={<Save size={16} />}
            isLoading={isSaving}
            disabled={isSaving}
            className={`${primaryButtonClassName} w-full! sm:w-auto!`}
          />
        </div>
      </form>

      <SelectModuleModal
        isOpen={isSelectModuleOpen}
        modules={effectiveModules}
        isLoading={targetCatalogsQuery.isFetching}
        selectedCodes={selectedModuleCode ? [selectedModuleCode] : []}
        excludeModuleCodes={assignedCodesList}
        onClose={() => setIsSelectModuleOpen(false)}
        onSelect={handleModulePicked}
      />
    </Modal>
  );
}
