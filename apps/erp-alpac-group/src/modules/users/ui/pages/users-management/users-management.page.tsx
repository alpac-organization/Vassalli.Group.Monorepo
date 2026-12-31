import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  AnimatedAlertWrapper,
  Avatar,
  Badges,
  Breadcrumb,
  Button,
  ContextMenu,
  type ContextMenuItem,
  DataTable,
  Dropdown,
  InputText,
  Pagination,
  SectionHeader,
  Switch,
  Tabs,
  type TabItem,
} from "@alpac/design-system";
import { Megaphone, Plus, ShieldCheck, UserPlus } from "lucide-react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { Loader } from "@app/shared/components/loaders/loader";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
} from "@app/shared/constants";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import type {
  CompanyModuleCatalogItem,
  GetUsersRequest,
  ModuleStatusValue,
  UserManagementCatalogs,
  UserManagementListItem,
  UserProfileDetail,
  UserStatusValue,
} from "@app/modules/users/domain/api-contract/users.types";
import {
  useModulesCatalog,
  useUserPresenceStream,
  useUsersManagement,
} from "@app/modules/users/ui/hooks/useUsersManagement";
import {
  formatRelativeSessionTime,
  resolveSessionStatusBadge,
  resolveUserStatusBadge,
  USER_BADGE_COLORS,
  USER_STATUS_BADGE_VARIANTS,
} from "@app/modules/users/ui/utils/user-status.variants";
import {
  AssignProfileModal,
  type AssignProfileSubmitValues,
} from "./components/assign-profile-modal";
import { ChangePasswordModal } from "./components/change-password-modal";
import {
  CreateModuleModal,
  type CreateModuleFormValues,
} from "./components/create-module-modal";
import { TopicsBroadcastsTab } from "./components/topics-broadcasts-tab";
import {
  UserCredentialsModal,
  type CreatedUserCredentials,
} from "./components/user-credentials-modal";
import { UserDetailModal } from "./components/user-detail-modal";
import {
  UserFormModal,
  type UserFormSubmitValues,
} from "./components/user-form-modal";

const PAGE_SIZE = 10;

const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const STATUS_OPTIONS = [
  { label: "Activo", value: "Active" },
  { label: "Bloqueado", value: "Locked" },
];

const MODULE_STATUS_OPTIONS: { label: string; value: ModuleStatusValue }[] = [
  { label: "Activo", value: "Active" },
  { label: "Mantenimiento", value: "Maintenance" },
  { label: "Inactivo", value: "Inactive" },
];

interface PendingStatusAction {
  user: UserManagementListItem;
  targetStatus: UserStatusValue;
  title: string;
  buttonLabel: string;
  variant: "warning" | "error" | "default";
}

export function UsersManagementPage() {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { companyId, companyAlias, companyName, moduleCode, role } =
    useUserStore();
  const isAdministrator = role === RoleEnum.ADMINISTRATOR;

  // Suscripción SSE en tiempo real para actualizar estado En línea / Desconectado al instante
  useUserPresenceStream(companyId, Boolean(companyId));

  // Tick cada 30s para que "Última conexión: hace X" avance en vivo sin recargar
  const [, setRelativeTimeTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setRelativeTimeTick((t) => t + 1);
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const {
    alertState,
    handleCloseAlert,
    handleRequestError,
    handleRequestSuccess,
  } = useAlertState();
  const { getMappedError } = useMappedError();

  // Draft filter inputs
  const [searchDraft, setSearchDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState<UserStatusValue | "">("");
  const [branchDraft, setBranchDraft] = useState("");
  const [areaDraft, setAreaDraft] = useState("");

  // Applied filters
  const [appliedFilters, setAppliedFilters] = useState<
    Omit<GetUsersRequest, "company_id">
  >({
    search: "",
    status: "",
    branch_id: "",
    area_id: "",
    page_number: 1,
    page_size: PAGE_SIZE,
  });

  const [activeTab, setActiveTab] = useState<string>("users");
  const [isCreateModuleOpen, setIsCreateModuleOpen] = useState(false);
  const [isCreateTopicOpen, setIsCreateTopicOpen] = useState(false);

  // Modals state
  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    user: UserManagementListItem | null;
  }>({ open: false, mode: "create", user: null });

  const [detailUser, setDetailUser] = useState<UserManagementListItem | null>(
    null,
  );
  const [profileModalState, setProfileModalState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    user: UserManagementListItem | null;
    profile: UserProfileDetail | null;
    existingCompanyIds: string[];
    defaultTargetCompanyId?: string;
    lockTargetCompany?: boolean;
  }>({
    open: false,
    mode: "create",
    user: null,
    profile: null,
    existingCompanyIds: [],
  });
  const [passwordUser, setPasswordUser] =
    useState<UserManagementListItem | null>(null);
  const [pendingStatusAction, setPendingStatusAction] =
    useState<PendingStatusAction | null>(null);
  const [createdCredentials, setCreatedCredentials] =
    useState<CreatedUserCredentials | null>(null);

  const {
    GetUsers,
    GetCatalogs,
    CreateUser,
    UpdateUser,
    UpdateUserStatus,
    ChangeUserPassword,
    AssignUserProfile,
    UpdateUserProfile,
  } = useUsersManagement({
    company_id: companyId,
    ...appliedFilters,
  });

  const { GetModulesCatalog, CreateModule, ToggleCompanyModule } =
    useModulesCatalog(
      companyId,
      activeTab === "modules" || activeTab === "topics",
    );

  // Catálogos existentes del ERP (sucursales y áreas; los centros de costo se cargan al seleccionar un área en la modal)
  const { GetBranchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const { GetAreasByCompany } = useAreas({
    company_id: companyId ?? "",
    module_code: moduleCode,
  });

  const resolvedCatalogs = useMemo<UserManagementCatalogs>(() => {
    const apiCatalogs = GetCatalogs.data;

    const branches =
      apiCatalogs?.branches && apiCatalogs.branches.length > 0
        ? apiCatalogs.branches
        : (GetBranchesQuery.data ?? []).map((b) => ({
            branch_id: b.branch_id,
            branch_name: b.branch_name,
            branch_code: null,
          }));

    const areas =
      apiCatalogs?.areas && apiCatalogs.areas.length > 0
        ? apiCatalogs.areas
        : (GetAreasByCompany.data ?? []).map((a) => ({
            work_area_id: a.work_area_id,
            work_area_name: a.work_area_name,
          }));

    return {
      companies: apiCatalogs?.companies ?? [],
      modules: apiCatalogs?.modules ?? [],
      roles: apiCatalogs?.roles ?? [],
      branches,
      areas,
      cost_centers: apiCatalogs?.cost_centers ?? [],
    };
  }, [GetCatalogs.data, GetBranchesQuery.data, GetAreasByCompany.data]);

  const usersPage = GetUsers.data;
  const usersList = usersPage?.data ?? [];

  const usersLoadError = useMemo(() => {
    const err = (GetUsers.error ?? GetCatalogs.error) as
      | ApiErrorResponse
      | null
      | undefined;
    if (!err) return null;
    if (err.status === 404) {
      return "Los nuevos endpoints de gestión de usuarios (/users y /users/catalogs) aún no están desplegados en el API configurado en VITE_API_URL.";
    }
    return getMappedError(err).description;
  }, [GetUsers.error, GetCatalogs.error, getMappedError]);

  const branchOptions = useMemo(
    () =>
      resolvedCatalogs.branches.map((b) => ({
        label: b.branch_code
          ? `${b.branch_code} · ${b.branch_name}`
          : b.branch_name,
        value: b.branch_id,
      })),
    [resolvedCatalogs.branches],
  );

  const areaOptions = useMemo(
    () =>
      resolvedCatalogs.areas.map((a) => ({
        label: a.work_area_name,
        value: a.work_area_id,
      })),
    [resolvedCatalogs.areas],
  );

  const handleApplyFilters = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      setAppliedFilters({
        search: searchDraft.trim(),
        status: statusDraft,
        branch_id: branchDraft,
        area_id: areaDraft,
        page_number: 1,
        page_size: PAGE_SIZE,
      });
    },
    [searchDraft, statusDraft, branchDraft, areaDraft],
  );

  const handleClearFilters = useCallback(() => {
    setSearchDraft("");
    setStatusDraft("");
    setBranchDraft("");
    setAreaDraft("");
    setAppliedFilters({
      search: "",
      status: "",
      branch_id: "",
      area_id: "",
      page_number: 1,
      page_size: PAGE_SIZE,
    });
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setAppliedFilters((prev) => ({ ...prev, page_number: page }));
  }, []);

  const showApiError = useCallback(
    (err: unknown, fallbackTitle = "Error en la operación") => {
      const mapped = getMappedError(err as ApiErrorResponse);
      handleRequestError(mapped.description, fallbackTitle);
    },
    [getMappedError, handleRequestError],
  );

  const handleOpenCreate = () => {
    setFormModalState({ open: true, mode: "create", user: null });
  };

  const handleCreateModuleSubmit = async (values: CreateModuleFormValues) => {
    try {
      await CreateModule.mutateAsync({
        company_id: companyId,
        module_name: values.module_name,
        code: values.code,
        path_redirect: values.path_redirect,
        description: values.description,
        icon_normal_url: values.icon_normal_url,
        icon_neutral_url: values.icon_neutral_url,
        status: values.status,
        assign_to_all_companies: values.assign_to_all_companies,
      });
      handleRequestSuccess(
        "El módulo fue registrado correctamente en el catálogo.",
        "Módulo creado",
      );
      setIsCreateModuleOpen(false);
    } catch (err) {
      showApiError(err, "No se pudo crear el módulo");
    }
  };

  const handleOpenEdit = (user: UserManagementListItem) => {
    setFormModalState({ open: true, mode: "edit", user });
  };

  const handleOpenAssignProfile = (
    user: UserManagementListItem,
    existingCompanyIds: string[] = [],
    options?: { defaultTargetCompanyId?: string; lockTargetCompany?: boolean },
  ) => {
    setProfileModalState({
      open: true,
      mode: "create",
      user,
      profile: null,
      existingCompanyIds,
      defaultTargetCompanyId: options?.defaultTargetCompanyId,
      lockTargetCompany: options?.lockTargetCompany,
    });
  };

  const handleOpenEditProfile = (
    user: UserManagementListItem,
    profile: UserProfileDetail,
  ) => {
    setProfileModalState({
      open: true,
      mode: "edit",
      user,
      profile,
      existingCompanyIds: [],
    });
  };

  const handleProfileSubmit = async (values: AssignProfileSubmitValues) => {
    if (!profileModalState.user) return;

    try {
      if (profileModalState.mode === "create") {
        await AssignUserProfile.mutateAsync({
          company_id: companyId,
          user_id: profileModalState.user.user_id,
          target_company_id: values.target_company_id,
          branch_id: values.branch_id,
          area_id: values.area_id,
          cost_center_id: values.cost_center_id,
          is_active: values.is_active,
          modules_with_access: values.modules_with_access,
        });
        handleRequestSuccess(
          "Perfil asignado al usuario correctamente.",
          "Perfil asignado",
        );
      } else if (profileModalState.profile) {
        await UpdateUserProfile.mutateAsync({
          company_id: companyId,
          user_id: profileModalState.user.user_id,
          profile_id: profileModalState.profile.profile_id,
          branch_id: values.branch_id,
          area_id: values.area_id,
          cost_center_id: values.cost_center_id,
          is_active: values.is_active,
          modules_with_access: values.modules_with_access,
        });
        handleRequestSuccess(
          "El perfil del usuario fue actualizado correctamente.",
          "Perfil actualizado",
        );
      }
      setProfileModalState({
        open: false,
        mode: "create",
        user: null,
        profile: null,
        existingCompanyIds: [],
      });
    } catch (err) {
      showApiError(
        err,
        profileModalState.mode === "create"
          ? "No se pudo asignar el perfil"
          : "No se pudo actualizar el perfil",
      );
    }
  };

  const handleFormSubmit = async (values: UserFormSubmitValues) => {
    try {
      if (formModalState.mode === "create") {
        const created = await CreateUser.mutateAsync({
          company_id: companyId,
          full_name: values.full_name,
          email: values.email,
          password: values.password ?? "",
          identification_number: values.identification_number,
          user_type: values.user_type,
          branch_id: values.branch_id,
          area_id: values.area_id,
          cost_center_id: values.cost_center_id,
          modules_with_access: values.modules_with_access,
        });
        setCreatedCredentials({
          full_name: created?.full_name?.trim() || values.full_name,
          user_name: created?.user_name?.trim() || values.email,
          email: values.email,
          password: values.password ?? "",
        });
        handleRequestSuccess(
          "El usuario fue creado correctamente.",
          "Usuario creado",
        );
      } else if (formModalState.user) {
        const currentEmail = formModalState.user.email?.trim().toLowerCase() ?? "";
        const nextEmail = values.email.trim();
        const emailChanged = nextEmail.toLowerCase() !== currentEmail;

        await UpdateUser.mutateAsync({
          company_id: companyId,
          user_id: formModalState.user.user_id,
          full_name: values.full_name,
          ...(emailChanged ? { email: nextEmail } : {}),
          identification_number: values.identification_number,
          user_type: values.user_type,
          branch_id: values.branch_id,
          area_id: values.area_id,
          cost_center_id: values.cost_center_id,
          modules_with_access: values.modules_with_access,
        });
        handleRequestSuccess(
          "Los datos y accesos del usuario fueron actualizados.",
          "Usuario actualizado",
        );
      }
      setFormModalState({ open: false, mode: "create", user: null });
    } catch (err) {
      showApiError(
        err,
        formModalState.mode === "create"
          ? "No se pudo crear el usuario"
          : "No se pudo actualizar el usuario",
      );
    }
  };

  const handleRequestStatusChange = (
    user: UserManagementListItem,
    targetStatus: UserStatusValue,
  ) => {
    const displayName = user.full_name || user.user_name || "este usuario";
    if (targetStatus === "Locked") {
      setPendingStatusAction({
        user,
        targetStatus,
        title: `¿Deseas bloquear a ${displayName}? Se cerrarán sus sesiones activas y no podrá iniciar sesión.`,
        buttonLabel: "Bloquear usuario",
        variant: "warning",
      });
      return;
    }

    if (targetStatus === "Inactive") {
      setPendingStatusAction({
        user,
        targetStatus,
        title: `¿Deseas eliminar a ${displayName}? Se cerrarán sus sesiones activas y perderá acceso al sistema.`,
        buttonLabel: "Eliminar usuario",
        variant: "warning",
      });
      return;
    }

    setPendingStatusAction({
      user,
      targetStatus: "Active",
      title:
        user.user_status === "Locked"
          ? `¿Deseas desbloquear a ${displayName}?`
          : `¿Deseas restaurar a ${displayName}?`,
      buttonLabel:
        user.user_status === "Locked"
          ? "Desbloquear usuario"
          : "Restaurar usuario",
      variant: "default",
    });
  };

  const handleConfirmStatusChange = async (
    _type: string,
    observation?: string,
  ) => {
    if (!pendingStatusAction) return;

    try {
      await UpdateUserStatus.mutateAsync({
        company_id: companyId,
        user_id: pendingStatusAction.user.user_id,
        status: pendingStatusAction.targetStatus,
        reason: observation?.trim() || undefined,
      });

      const statusLabel =
        USER_STATUS_BADGE_VARIANTS[pendingStatusAction.targetStatus]?.label ??
        pendingStatusAction.targetStatus;
      handleRequestSuccess(
        `El estado del usuario cambió a "${statusLabel}".`,
        "Estado actualizado",
      );
      setPendingStatusAction(null);
    } catch (err) {
      showApiError(err, "No se pudo actualizar el estado");
    }
  };

  const handleConfirmPasswordChange = async (
    newPassword: string,
    revokeActiveSessions: boolean,
  ) => {
    if (!passwordUser) return;

    try {
      await ChangeUserPassword.mutateAsync({
        company_id: companyId,
        user_id: passwordUser.user_id,
        new_password: newPassword,
        revoke_active_sessions: revokeActiveSessions,
      });

      handleRequestSuccess(
        revokeActiveSessions
          ? "Contraseña actualizada y sesiones activas revocadas."
          : "Contraseña actualizada correctamente.",
        "Contraseña actualizada",
      );
      setPasswordUser(null);
    } catch (err) {
      showApiError(err, "No se pudo cambiar la contraseña");
    }
  };

  const filterItems = useMemo<FilterBarItem[]>(
    () => [
      {
        id: "search",
        content: (
          <InputText
            label="Buscar usuario"
            placeholder="Nombre, usuario, correo o cédula..."
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            labelClassName={labelClassName}
            className={inputClassName}
          />
        ),
      },
      {
        id: "status",
        content: (
          <Dropdown
            label="Estado"
            placeholder="Seleccione un estado..."
            value={statusDraft || null}
            onChange={(val) => setStatusDraft((val as UserStatusValue) || "")}
            options={STATUS_OPTIONS}
            appearance="dark"
            labelClassName="text-black! dark:text-white!"
            valueClassName="text-black! dark:text-white!"
            className={dropdownClassName}
          />
        ),
      },
      {
        id: "branch",
        content: (
          <Dropdown
            label="Sucursal"
            placeholder="Seleccione una sucursal..."
            value={branchDraft || null}
            onChange={(val) => setBranchDraft(val ?? "")}
            options={branchOptions}
            appearance="dark"
            labelClassName="text-black! dark:text-white!"
            valueClassName="text-black! dark:text-white!"
            className={dropdownClassName}
          />
        ),
      },
      {
        id: "area",
        content: (
          <Dropdown
            label="Área"
            placeholder="Seleccione un área..."
            value={areaDraft || null}
            onChange={(val) => setAreaDraft(val ?? "")}
            options={areaOptions}
            appearance="dark"
            labelClassName="text-black! dark:text-white!"
            valueClassName="text-black! dark:text-white!"
            className={dropdownClassName}
          />
        ),
      },
    ],
    [
      searchDraft,
      statusDraft,
      branchDraft,
      areaDraft,
      branchOptions,
      areaOptions,
    ],
  );

  const lastUserId =
    usersList.length > 0 ? usersList[usersList.length - 1].user_id : undefined;

  const columns = useMemo(
    () => [
      {
        key: "full_name",
        label: "Usuario",
        render: (row: UserManagementListItem) => (
          <div className="flex items-center gap-3 min-w-[220px]">
            <Avatar
              label={row.full_name || row.user_name || "U"}
              pictureUrl={row.picture_url ?? undefined}
              hasLabel={false}
            />
            <div className="flex flex-col min-w-0">
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                {row.full_name || "Sin nombre"}
              </span>
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                {row.user_name ? `@${row.user_name}` : ""}
                {row.user_name && row.email ? " · " : ""}
                {row.email || ""}
              </span>
            </div>
          </div>
        ),
      },
      {
        key: "user_status",
        label: "Estado",
        render: (row: UserManagementListItem) => {
          const info = resolveUserStatusBadge(row.user_status);
          return <Badges label={info.label} color={info.color} />;
        },
      },
      {
        key: "session_status",
        label: "Sesión",
        render: (row: UserManagementListItem) => {
          const sessionBadge = resolveSessionStatusBadge(row.is_online);
          return (
            <div className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  row.is_online
                    ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]"
                    : "bg-slate-400 dark:bg-slate-500"
                }`}
              />
              <Badges label={sessionBadge.label} color={sessionBadge.color} />
            </div>
          );
        },
      },
      {
        key: "last_login_at",
        label: "Último acceso",
        render: (row: UserManagementListItem) => {
          const relativeTime = formatRelativeSessionTime(row.last_login_at);
          const sessionCompany =
            row.last_company_alias || row.last_company_name || null;
          return (
            <div
              className="flex flex-col text-xs min-w-[140px]"
              title={
                [
                  row.last_company_name || row.last_company_alias,
                  row.last_login_at
                    ? new Date(row.last_login_at).toLocaleString("es-NI")
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || undefined
              }
            >
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {sessionCompany || "—"}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {row.is_online
                  ? "Activo ahorita"
                  : row.last_login_at
                    ? `Última conexión: ${relativeTime.toLowerCase()}`
                    : "Sin conexiones"}
              </span>
            </div>
          );
        },
      },
      {
        key: "branch_name",
        label: "Sucursal y Área",
        render: (row: UserManagementListItem) =>
          row.has_current_company_profile ? (
            <div className="flex flex-col text-xs">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                {row.branch_name || "Sin sucursal"}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {row.area_name || "Sin área"}
                {row.cost_center_name ? ` · ${row.cost_center_name}` : ""}
              </span>
            </div>
          ) : (
            <Badges
              label="Sin perfil en esta empresa"
              color="bg-amber-500/15 text-amber-700 border border-amber-500/30 dark:text-amber-300 dark:border-amber-400/40"
            />
          ),
      },
      {
        key: "modules_count",
        label: "Módulos",
        render: (row: UserManagementListItem) => (
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck
              size={14}
              className="text-alpac-primary-600 dark:text-alpac-primary-400"
            />
            <Badges
              label={`${row.modules_count} ${row.modules_count === 1 ? "módulo" : "módulos"}`}
              color={
                row.modules_count > 0
                  ? USER_BADGE_COLORS.info
                  : USER_BADGE_COLORS.neutral
              }
            />
          </div>
        ),
      },
      {
        key: "actions",
        label: "Acciones",
        render: (row: UserManagementListItem) => {
          const menuItems: ContextMenuItem[] = [
            {
              label: "Ver detalle y perfiles",
              onClick: () => setDetailUser(row),
            },
          ];

          if (row.has_current_company_profile) {
            menuItems.push({
              label: "Editar usuario y accesos",
              onClick: () => handleOpenEdit(row),
            });
          } else {
            menuItems.push({
              label: "Asociar perfil a esta empresa",
              onClick: () =>
                handleOpenAssignProfile(row, [], {
                  defaultTargetCompanyId: companyId,
                  lockTargetCompany: true,
                }),
            });
          }

          menuItems.push({
            label: "Cambiar contraseña",
            onClick: () => setPasswordUser(row),
          });

          if (row.user_status === "Locked") {
            menuItems.push({
              label: "Desbloquear usuario",
              onClick: () => handleRequestStatusChange(row, "Active"),
            });
          } else if (row.user_status === "Active") {
            menuItems.push({
              label: "Bloquear usuario",
              onClick: () => handleRequestStatusChange(row, "Locked"),
            });
          }

          if (row.user_status === "Inactive") {
            menuItems.push({
              label: "Restaurar usuario",
              onClick: () => handleRequestStatusChange(row, "Active"),
            });
          } else {
            menuItems.push({
              label: "Eliminar usuario",
              onClick: () => handleRequestStatusChange(row, "Inactive"),
            });
          }

          return (
            <ContextMenu
              items={menuItems}
              triggerClassName={contextMenuButton}
              openUpOnMobile={row.user_id === lastUserId}
            />
          );
        },
      },
    ],
    [lastUserId],
  );

  const handleToggleCompanyModule = useCallback(
    async (mod: CompanyModuleCatalogItem) => {
      try {
        await ToggleCompanyModule.mutateAsync({
          module_id: mod.module_id,
          is_active: !mod.is_enabled_for_company,
        });
        handleRequestSuccess(
          !mod.is_enabled_for_company
            ? `El módulo "${mod.module_name}" fue habilitado para esta empresa.`
            : `El módulo "${mod.module_name}" fue deshabilitado para esta empresa.`,
          "Módulo actualizado",
        );
      } catch (err) {
        showApiError(err, "No se pudo actualizar el módulo");
      }
    },
    [ToggleCompanyModule, handleRequestSuccess, showApiError],
  );

  const handleChangeModuleStatus = useCallback(
    async (mod: CompanyModuleCatalogItem, nextStatus: ModuleStatusValue) => {
      if (nextStatus === mod.module_status) return;
      try {
        await ToggleCompanyModule.mutateAsync({
          module_id: mod.module_id,
          module_status: nextStatus,
        });
        const label =
          nextStatus === "Maintenance"
            ? "Mantenimiento"
            : nextStatus === "Inactive"
              ? "Inactivo"
              : "Activo";
        handleRequestSuccess(
          `El estado de "${mod.module_name}" cambió a ${label}.`,
          "Estado del módulo actualizado",
        );
      } catch (err) {
        showApiError(err, "No se pudo cambiar el estado del módulo");
      }
    },
    [ToggleCompanyModule, handleRequestSuccess, showApiError],
  );

  const moduleColumns = useMemo(
    () => [
      {
        key: "module_name",
        label: "Módulo",
        render: (row: CompanyModuleCatalogItem) => (
          <div className="flex flex-col min-w-[180px]">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {row.module_name || "Sin nombre"}
            </span>
            {row.description ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {row.description}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "code",
        label: "Código",
        render: (row: CompanyModuleCatalogItem) => (
          <div className="flex flex-col items-start gap-1">
            <Badges label={row.code || "—"} color={USER_BADGE_COLORS.neutral} />
            {row.custom_code ? (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {row.custom_code}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "path_redirect",
        label: "Ruta",
        render: (row: CompanyModuleCatalogItem) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {row.path_redirect || "—"}
          </span>
        ),
      },
      {
        key: "module_status",
        label: "Estado",
        render: (row: CompanyModuleCatalogItem) => {
          const statusLabel =
            row.module_status === "Maintenance"
              ? "Mantenimiento"
              : row.module_status === "Inactive"
                ? "Inactivo"
                : "Activo";
          const statusColor =
            row.module_status === "Maintenance"
              ? USER_BADGE_COLORS.warning
              : row.module_status === "Inactive"
                ? USER_BADGE_COLORS.danger
                : USER_BADGE_COLORS.primary;
          return (
            <div className="flex flex-col gap-1.5 min-w-[160px]">
              <div className="flex items-center">
                <Badges label={statusLabel} color={statusColor} />
              </div>
              <Dropdown
                options={MODULE_STATUS_OPTIONS}
                value={row.module_status}
                disabled={ToggleCompanyModule.isPending}
                onChange={(val) => {
                  const next = val as ModuleStatusValue;
                  if (next) void handleChangeModuleStatus(row, next);
                }}
                className="w-full! rounded-md! text-xs! dark:bg-[#272b34]! dark:border-slate-600!"
              />
            </div>
          );
        },
      },
      {
        key: "is_enabled_for_company",
        label: "Habilitado en empresa",
        render: (row: CompanyModuleCatalogItem) => (
          <div className="inline-flex items-center gap-2.5">
            <Switch
              checked={row.is_enabled_for_company}
              disabled={ToggleCompanyModule.isPending}
              onChange={() => void handleToggleCompanyModule(row)}
            />
            <Badges
              label={row.is_enabled_for_company ? "Habilitado" : "No habilitado"}
              color={
                row.is_enabled_for_company
                  ? USER_BADGE_COLORS.primary
                  : USER_BADGE_COLORS.neutral
              }
            />
          </div>
        ),
      },
    ],
    [
      ToggleCompanyModule.isPending,
      handleToggleCompanyModule,
      handleChangeModuleStatus,
    ],
  );

  const tabItems = useMemo<TabItem<string>[]>(
    () => [
      {
        id: "users",
        label: "Usuarios",
        render: () => (
          <div className="flex flex-col gap-5 pt-2">
            {usersLoadError ? (
              <Alert
                type="warning"
                title="No se pudieron cargar los datos del servidor"
                message={usersLoadError}
              />
            ) : null}

            <FilterBar
              headerTitle="Filtros de búsqueda"
              headerSubtitle="Utiliza los filtros de búsqueda para una búsqueda más rápida."
              items={filterItems}
              onSubmit={handleApplyFilters}
              onClear={handleClearFilters}
              applyLabel="Filtrar"
              clearLabel="Limpiar"
              shortcutsDisabled={
                formModalState.open ||
                profileModalState.open ||
                isCreateModuleOpen ||
                Boolean(createdCredentials) ||
                Boolean(detailUser) ||
                Boolean(passwordUser) ||
                Boolean(pendingStatusAction)
              }
            />

            <DataTable
              title="Usuarios registrados"
              data={usersList}
              columns={columns}
              pagination={
                <Pagination
                  currentPage={
                    usersPage?.page_number || (appliedFilters.page_number ?? 1)
                  }
                  pageSize={usersPage?.page_size || PAGE_SIZE}
                  totalRecords={usersPage?.total ?? 0}
                  onPageChange={handlePageChange}
                  disabled={GetUsers.isFetching}
                />
              }
            />
          </div>
        ),
      },
      {
        id: "modules",
        label: "Módulos",
        render: () => (
          <div className="flex flex-col gap-4 pt-2">
            <DataTable
              isLoading={GetModulesCatalog.isPending}
              loadingTitle="Cargando módulos..."
              title="Catálogo de módulos"
              data={GetModulesCatalog.data ?? []}
              columns={moduleColumns}
            />
          </div>
        ),
      },
      {
        id: "topics",
        label: "Notificaciones",
        render: () => (
          <TopicsBroadcastsTab
            companyAlias={companyAlias}
            companyName={companyName}
            modules={(GetModulesCatalog.data ?? []).map((m) => ({
              module_id: m.module_id,
              code: m.code,
              name: m.module_name,
            }))}
            isCreateOpen={isCreateTopicOpen}
            onCloseCreate={() => setIsCreateTopicOpen(false)}
          />
        ),
      },
    ],
    [
      usersLoadError,
      filterItems,
      handleApplyFilters,
      handleClearFilters,
      formModalState.open,
      profileModalState.open,
      isCreateModuleOpen,
      isCreateTopicOpen,
      companyAlias,
      companyName,
      detailUser,
      passwordUser,
      pendingStatusAction,
      usersList,
      columns,
      usersPage?.page_number,
      usersPage?.page_size,
      usersPage?.total,
      appliedFilters.page_number,
      handlePageChange,
      GetUsers.isFetching,
      GetModulesCatalog.isPending,
      GetModulesCatalog.data,
      moduleColumns,
    ],
  );

  return (
    <div className="flex flex-col gap-5">
      {GetUsers.isPending && activeTab === "users" && (
        <Loader title="Cargando usuarios..." />
      )}

      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Usuarios",
              url: `${baseUrl}/control-users/management`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            title={
              activeTab === "modules"
                ? "Módulos"
                : activeTab === "topics"
                  ? "Notificaciones"
                  : "Usuarios"
            }
            subtitle={
              activeTab === "modules"
                ? "Administra y registra los módulos disponibles para asignar accesos."
                : activeTab === "topics"
                  ? "Envía comunicados, eventos o mensajes por empresa o módulo, al instante o programados."
                  : "Administra cuentas, roles, accesos a módulos, bloqueos y contraseñas."
            }
          />
        </div>
        <div className="flex w-full shrink-0 gap-2 sm:w-auto">
          {activeTab === "modules" ? (
            <Button
              type="button"
              size="giant"
              label="Nuevo módulo"
              icon={<Plus size={16} />}
              className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              onClick={() => setIsCreateModuleOpen(true)}
            />
          ) : activeTab === "topics" ? (
            <Button
              type="button"
              size="giant"
              label="Mandar notificación"
              icon={<Megaphone size={16} />}
              className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              onClick={() => setIsCreateTopicOpen(true)}
            />
          ) : (
            <Button
              type="button"
              size="giant"
              label="Nuevo usuario"
              icon={<UserPlus size={16} />}
              className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              onClick={handleOpenCreate}
            />
          )}
        </div>
      </div>

      <hr className="border-slate-200 dark:border-neutral-700" />

      <Tabs
        activeTab={activeTab}
        tabItems={tabItems}
        onTabChange={setActiveTab}
      />

      <CreateModuleModal
        isOpen={isCreateModuleOpen}
        isSaving={CreateModule.isPending}
        onClose={() => setIsCreateModuleOpen(false)}
        onSubmit={handleCreateModuleSubmit}
      />

      <UserCredentialsModal
        isOpen={Boolean(createdCredentials)}
        credentials={createdCredentials}
        onClose={() => setCreatedCredentials(null)}
      />

      <UserFormModal
        isOpen={formModalState.open}
        mode={formModalState.mode}
        user={formModalState.user}
        catalogs={resolvedCatalogs}
        isSaving={CreateUser.isPending || UpdateUser.isPending}
        onClose={() =>
          setFormModalState({ open: false, mode: "create", user: null })
        }
        onSubmit={handleFormSubmit}
      />

      <ChangePasswordModal
        isOpen={Boolean(passwordUser)}
        user={passwordUser}
        isSaving={ChangeUserPassword.isPending}
        onClose={() => setPasswordUser(null)}
        onConfirm={handleConfirmPasswordChange}
      />

      <UserDetailModal
        isOpen={Boolean(detailUser)}
        user={detailUser}
        canManageOtherProfiles={isAdministrator}
        onClose={() => setDetailUser(null)}
        onAssignProfile={isAdministrator ? handleOpenAssignProfile : undefined}
        onEditProfile={isAdministrator ? handleOpenEditProfile : undefined}
      />

      <AssignProfileModal
        isOpen={profileModalState.open}
        mode={profileModalState.mode}
        user={profileModalState.user}
        profile={profileModalState.profile}
        existingCompanyIds={profileModalState.existingCompanyIds}
        defaultTargetCompanyId={profileModalState.defaultTargetCompanyId}
        lockTargetCompany={profileModalState.lockTargetCompany}
        catalogs={resolvedCatalogs}
        isSaving={AssignUserProfile.isPending || UpdateUserProfile.isPending}
        onClose={() =>
          setProfileModalState({
            open: false,
            mode: "create",
            user: null,
            profile: null,
            existingCompanyIds: [],
          })
        }
        onSubmit={handleProfileSubmit}
      />

      <ConfirmModal
        isOpen={Boolean(pendingStatusAction)}
        type={
          pendingStatusAction?.targetStatus === "Active" ? "APPROVE" : "REJECT"
        }
        variant={pendingStatusAction?.variant ?? "default"}
        title={pendingStatusAction?.title ?? ""}
        buttonActionLabel={pendingStatusAction?.buttonLabel ?? "Confirmar"}
        hasObservation={pendingStatusAction?.targetStatus !== "Active"}
        observationLabel="Motivo del cambio de estado (opcional)"
        isObservationRequired={false}
        isLoading={UpdateUserStatus.isPending}
        onClose={() => setPendingStatusAction(null)}
        handleFinalAction={handleConfirmStatusChange}
      />

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        <Alert
          type={alertState?.type ?? "error"}
          title={alertState?.title}
          message={alertState?.message ?? ""}
          onClose={handleCloseAlert}
        />
      </AnimatedAlertWrapper>
    </div>
  );
}
