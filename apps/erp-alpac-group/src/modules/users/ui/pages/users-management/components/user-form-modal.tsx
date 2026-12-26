import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  Alert,
  Badges,
  Button,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { Plus, Save, Search, Trash2, X } from "lucide-react";
import type {
  UserCatalogModuleItem,
  UserManagementCatalogs,
  UserManagementListItem,
  UserModuleRoleInput,
  UserTypeValue,
} from "@app/modules/users/domain/api-contract/users.types";
import { SelectModuleModal } from "./select-module-modal";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import { USER_BADGE_COLORS } from "@app/modules/users/ui/utils/user-status.variants";

const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

export interface UserFormSubmitValues {
  full_name: string;
  email: string;
  password?: string;
  identification_number?: string;
  user_type: UserTypeValue;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
  modules_with_access: UserModuleRoleInput[];
}

export interface UserFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  user?: UserManagementListItem | null;
  catalogs?: UserManagementCatalogs;
  isSaving?: boolean;
  onClose: () => void;
  onSubmit: (values: UserFormSubmitValues) => void;
}

interface UserFormFields {
  full_name: string;
  email: string;
  identification_number: string;
  password: string;
  user_type: UserTypeValue;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
}

const USER_TYPE_OPTIONS = [
  { label: "Usuario estándar (ERP)", value: "StandardUser" },
  { label: "Autoservicio de empleado", value: "EmployeeSelfService" },
];

export function UserFormModal({
  isOpen,
  mode,
  user,
  catalogs,
  isSaving = false,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const { companyId, moduleCode } = useUserStore();
  const [modulesWithAccess, setModulesWithAccess] = useState<
    UserModuleRoleInput[]
  >([]);
  const [selectedModuleCode, setSelectedModuleCode] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [isSelectModuleOpen, setIsSelectModuleOpen] = useState(false);
  const [modulesError, setModulesError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<UserFormFields>({
    mode: "onChange",
    defaultValues: {
      full_name: "",
      email: "",
      identification_number: "",
      password: "",
      user_type: "StandardUser",
      branch_id: "",
      area_id: "",
      cost_center_id: "",
    },
  });

  const selectedAreaId = useWatch({ control, name: "area_id" });
  const selectedBranchId = useWatch({ control, name: "branch_id" });

  // Carga dinámica de centros de costo por área usando el endpoint existente del ERP
  const { GetCostCenters } = useCostCenters({
    getCostCentersPayload:
      isOpen && companyId && moduleCode && selectedAreaId
        ? {
            company_id: companyId,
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

    if (mode === "edit" && user) {
      reset({
        full_name: user.full_name ?? "",
        email: user.email ?? "",
        identification_number: user.identification_number ?? "",
        password: "",
        user_type: user.user_type ?? "StandardUser",
        branch_id: user.branch_id ?? "",
        area_id: user.area_id ?? "",
        cost_center_id: user.cost_center_id ?? "",
      });
      setModulesWithAccess(
        (user.modules ?? []).map((m) => ({
          module_code: m.module_code,
          role_id: m.role_id,
        })),
      );
    } else {
      reset({
        full_name: "",
        email: "",
        identification_number: "",
        password: "",
        user_type: "StandardUser",
        branch_id: "",
        area_id: "",
        cost_center_id: "",
      });
      setModulesWithAccess([]);
    }
  }, [isOpen, mode, user, reset]);

  const branchOptions = useMemo(
    () =>
      (catalogs?.branches ?? []).map((b) => ({
        label: b.branch_code
          ? `${b.branch_code} · ${b.branch_name}`
          : b.branch_name,
        value: b.branch_id,
      })),
    [catalogs?.branches],
  );

  const areaOptions = useMemo(
    () =>
      (catalogs?.areas ?? []).map((a) => ({
        label: a.work_area_name,
        value: a.work_area_id,
      })),
    [catalogs?.areas],
  );

  const costCenterOptions = useMemo(() => {
    if (!selectedAreaId) return [];

    if (GetCostCenters.data && GetCostCenters.data.length > 0) {
      return GetCostCenters.data.map((cc) => ({
        label: cc.cost_center_name,
        value: cc.cost_center_id,
      }));
    }

    const list = catalogs?.cost_centers ?? [];
    const filtered = list.filter((cc) => {
      if (cc.work_area_id !== selectedAreaId) {
        return false;
      }
      if (selectedBranchId && cc.branch_id && cc.branch_id !== selectedBranchId) {
        return false;
      }
      return true;
    });

    return filtered.map((cc) => ({
      label: cc.cost_center_name,
      value: cc.cost_center_id,
    }));
  }, [GetCostCenters.data, catalogs?.cost_centers, selectedAreaId, selectedBranchId]);

  const assignedCodesList = useMemo(
    () => modulesWithAccess.map((m) => m.module_code),
    [modulesWithAccess],
  );

  const selectedModuleLabel = useMemo(() => {
    if (!selectedModuleCode) return "";
    const mod = (catalogs?.modules ?? []).find(
      (m) => m.code === selectedModuleCode,
    );
    return mod ? `${mod.name} (${mod.code})` : selectedModuleCode;
  }, [catalogs?.modules, selectedModuleCode]);

  const handleModulePicked = (selected: UserCatalogModuleItem[]) => {
    const first = selected[0];
    if (first) {
      setSelectedModuleCode(first.code);
    }
  };

  const roleOptions = useMemo(
    () =>
      (catalogs?.roles ?? []).map((r) => ({
        label: r.name,
        value: r.role_id,
      })),
    [catalogs?.roles],
  );

  const moduleNameByCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of catalogs?.modules ?? []) {
      map.set(m.code, m.name);
    }
    for (const m of user?.modules ?? []) {
      if (!map.has(m.module_code)) map.set(m.module_code, m.module_name);
    }
    return map;
  }, [catalogs?.modules, user?.modules]);

  const roleNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of catalogs?.roles ?? []) {
      map.set(r.role_id, r.name);
    }
    for (const m of user?.modules ?? []) {
      if (!map.has(m.role_id)) map.set(m.role_id, m.role_name);
    }
    return map;
  }, [catalogs?.roles, user?.modules]);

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

  const handleRemoveModule = (moduleCodeToRemove: string) => {
    setModulesWithAccess((prev) =>
      prev.filter((item) => item.module_code !== moduleCodeToRemove),
    );
  };

  const onValidSubmit = (data: UserFormFields) => {
    if (modulesWithAccess.length === 0) {
      setModulesError("Asigne al menos un módulo con su rol.");
      return;
    }

    setModulesError(null);
    onSubmit({
      full_name: data.full_name.trim(),
      email: data.email.trim(),
      password: mode === "create" ? data.password.trim() : undefined,
      identification_number: data.identification_number.trim() || undefined,
      user_type: data.user_type,
      branch_id: data.branch_id,
      area_id: data.area_id,
      cost_center_id: data.cost_center_id,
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
                  ? "Crear nuevo usuario"
                  : "Editar usuario y accesos"
              }
              subtitle={
                mode === "create"
                  ? "Registra una cuenta de usuario, su ubicación organizacional y los módulos a los que tendrá acceso."
                  : `Actualiza la información y permisos de ${user?.full_name || user?.user_name || "este usuario"}.`
              }
            />

            {modulesError ? (
              <Alert
                type="warning"
                title="Accesos requeridos"
                message={modulesError}
                onClose={() => setModulesError(null)}
              />
            ) : null}

            {/* Datos de la cuenta */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputText
                label="Nombre completo *"
                placeholder="Ej. María Fernanda López"
                className={inputClassName}
                labelClassName={labelClassName}
                error={errors.full_name?.message}
                {...register("full_name", {
                  required: "El nombre completo es obligatorio.",
                })}
              />

              <InputText
                label="Correo electrónico *"
                type="email"
                placeholder="usuario@empresa.com"
                className={inputClassName}
                labelClassName={labelClassName}
                error={errors.email?.message}
                {...register("email", {
                  required: "El correo electrónico es obligatorio.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Ingrese un correo electrónico válido.",
                  },
                })}
              />

              <InputText
                label="Cédula / Identificación"
                placeholder="001-000000-0000A"
                className={inputClassName}
                labelClassName={labelClassName}
                error={errors.identification_number?.message}
                {...register("identification_number", {
                  onChange: (e) => {
                    e.target.value = formatIdentificationNumber(e.target.value);
                  },
                })}
              />

              <Controller
                name="user_type"
                control={control}
                rules={{ required: "Seleccione el tipo de usuario." }}
                render={({ field }) => (
                  <Dropdown
                    label="Tipo de usuario *"
                    appearance="dark"
                    options={USER_TYPE_OPTIONS}
                    value={field.value}
                    onChange={(val) => field.onChange(val as UserTypeValue)}
                    className={dropdownClassName}
                    labelClassName={labelClassName}
                    valueClassName={labelClassName}
                    error={errors.user_type?.message}
                  />
                )}
              />

              {mode === "create" ? (
                <div className="sm:col-span-2">
                  <InputText
                    label="Contraseña inicial * (mínimo 8 caracteres)"
                    type="password"
                    isPassword
                    placeholder="Ingresa una contraseña segura"
                    className={inputClassName}
                    labelClassName={labelClassName}
                    error={errors.password?.message}
                    {...register("password", {
                      required: "La contraseña inicial es obligatoria.",
                      minLength: {
                        value: 8,
                        message: "La contraseña debe tener al menos 8 caracteres.",
                      },
                    })}
                  />
                </div>
              ) : null}
            </div>

            {/* Ubicación organizacional */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Controller
                name="branch_id"
                control={control}
                rules={{ required: "Seleccione una sucursal." }}
                render={({ field }) => (
                  <Dropdown
                    label="Sucursal *"
                    placeholder="Seleccionar sucursal"
                    appearance="dark"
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
                    placeholder="Seleccionar área"
                    appearance="dark"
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
                    isLoading={Boolean(selectedAreaId) && GetCostCenters.isFetching}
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

            {/* Módulos y Roles */}
            <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-neutral-700">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Módulos y roles asignados *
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
                  Aún no hay módulos asignados. Agrega al menos uno arriba.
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
            label={mode === "create" ? "Crear usuario" : "Guardar cambios"}
            icon={<Save size={16} />}
            isLoading={isSaving}
            disabled={isSaving}
            className={`${primaryButtonClassName} w-full! sm:w-auto!`}
          />
        </div>
      </form>

      <SelectModuleModal
        isOpen={isSelectModuleOpen}
        modules={catalogs?.modules ?? []}
        selectedCodes={selectedModuleCode ? [selectedModuleCode] : []}
        excludeModuleCodes={assignedCodesList}
        onClose={() => setIsSelectModuleOpen(false)}
        onSelect={handleModulePicked}
      />
    </Modal>
  );
}
