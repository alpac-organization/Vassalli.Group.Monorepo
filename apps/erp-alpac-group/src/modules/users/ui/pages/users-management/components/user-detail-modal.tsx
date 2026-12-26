import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Badges,
  Button,
  Modal,
  ScrollArea,
  Slider,
  type SliderItem,
} from "@alpac/design-system";
import {
  Building2,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useUserDetail } from "@app/modules/users/ui/hooks/useUsersManagement";
import type {
  UserManagementListItem,
  UserProfileDetail,
} from "@app/modules/users/domain/api-contract/users.types";
import {
  resolveSessionStatusBadge,
  resolveUserStatusBadge,
  resolveUserTypeBadge,
  USER_BADGE_COLORS,
} from "@app/modules/users/ui/utils/user-status.variants";
import {
  MODAL_PRIMARY_BUTTON_CLASS_NAME as primaryButtonClassName,
  MODAL_SECONDARY_BUTTON_CLASS_NAME as secondaryButtonClassName,
} from "@app/shared/constants";

export interface UserDetailModalProps {
  isOpen: boolean;
  user: UserManagementListItem | null;
  canManageOtherProfiles?: boolean;
  onClose: () => void;
  onAssignProfile?: (
    user: UserManagementListItem,
    existingCompanyIds: string[],
  ) => void;
  onEditProfile?: (
    user: UserManagementListItem,
    profile: UserProfileDetail,
  ) => void;
}

export function UserDetailModal({
  isOpen,
  user,
  canManageOtherProfiles = false,
  onClose,
  onAssignProfile,
  onEditProfile,
}: UserDetailModalProps) {
  const { companyId } = useUserStore();
  const detailQuery = useUserDetail(companyId, user?.user_id, isOpen);
  const { GetCompaniesQuery } = useCompanies();
  const detail = detailQuery.data;

  const [activeIndex, setActiveIndex] = useState(0);

  const profiles: UserProfileDetail[] = detail?.profiles ?? [];

  useEffect(() => {
    if (!isOpen) return;
    const currentIdx = profiles.findIndex((p) => p.company_id === companyId);
    setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
  }, [isOpen, user?.user_id, companyId, profiles.length]);

  const companyLogoById = useMemo(() => {
    const map = new Map<string, string>();
    const list = Array.isArray(GetCompaniesQuery.data)
      ? GetCompaniesQuery.data
      : [];
    for (const c of list) {
      const logo = c.image_url || c.neutral_image_url;
      if (logo) {
        map.set(c.company_id, logo);
      }
    }
    return map;
  }, [GetCompaniesQuery.data]);

  const displayFullName = detail?.full_name ?? user?.full_name;
  const displayUserName = detail?.user_name ?? user?.user_name;
  const displayEmail = detail?.email ?? user?.email;
  const displayId =
    detail?.identification_number ?? user?.identification_number;
  const displayPictureUrl = detail?.picture_url ?? user?.picture_url;
  const displayStatus = detail?.user_status ?? user?.user_status;
  const displayUserType = detail?.user_type ?? user?.user_type;

  const statusInfo = displayStatus
    ? resolveUserStatusBadge(displayStatus)
    : null;
  const userTypeInfo = displayUserType
    ? resolveUserTypeBadge(displayUserType)
    : null;

  const existingCompanyIds = profiles.map((p) => p.company_id);
  const isOnline = detail?.is_online ?? user?.is_online ?? false;
  const sessionBadge = resolveSessionStatusBadge(isOnline);

  const sliderItems = useMemo<SliderItem[]>(
    () =>
      profiles.map((profile) => {
        const logo = companyLogoById.get(profile.company_id);
        const isCurrentCompany = profile.company_id === companyId;

        return {
          id: profile.profile_id,
          label: profile.company_alias || profile.company_name,
          icon: logo ? (
            <img
              src={logo}
              alt={profile.company_alias || profile.company_name}
              className="h-6 w-6 rounded-md bg-white object-contain p-0.5 border border-slate-200 dark:border-neutral-600"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-500 dark:bg-neutral-700 dark:text-slate-300">
              <Building2 size={13} />
            </span>
          ),
          content: (
            <div
              className={`flex flex-col gap-3.5 sm:gap-4 rounded-xl border p-3.5 sm:p-5 ${
                isCurrentCompany
                  ? "border-alpac-primary-500/40 bg-alpac-primary-500/[0.04] dark:border-alpac-primary-400/30"
                  : "border-slate-200 bg-white dark:border-neutral-700 dark:bg-white/[0.02]"
              }`}
            >
              {/* Cabecera del perfil con logo de la empresa */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {logo ? (
                    <img
                      src={logo}
                      alt={profile.company_alias || profile.company_name}
                      className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-xl bg-white object-contain p-1.5 border border-slate-200 dark:border-neutral-600"
                    />
                  ) : (
                    <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-neutral-700 dark:text-slate-200">
                      <Building2 size={20} />
                    </div>
                  )}

                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[13.5px] sm:text-base font-bold leading-snug text-slate-900 dark:text-white">
                      {profile.company_name}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {profile.company_alias ? (
                        <Badges
                          label={profile.company_alias}
                          color={USER_BADGE_COLORS.neutral}
                        />
                      ) : null}
                      {isCurrentCompany ? (
                        <Badges
                          label="Empresa actual"
                          color={USER_BADGE_COLORS.info}
                        />
                      ) : null}
                      <Badges
                        label={profile.is_active ? "Activo" : "Inactivo"}
                        color={
                          profile.is_active
                            ? USER_BADGE_COLORS.primary
                            : USER_BADGE_COLORS.neutral
                        }
                      />
                    </div>
                  </div>
                </div>

                {canManageOtherProfiles && onEditProfile && user ? (
                  <Button
                    type="button"
                    size="small"
                    label="Editar perfil"
                    icon={<Pencil size={13} />}
                    onClick={() => onEditProfile(user, profile)}
                    className="w-full! sm:w-auto! rounded-md! border border-slate-300 bg-transparent! px-3! py-2! sm:py-1.5! text-xs! text-slate-700! hover:bg-slate-100! dark:border-neutral-600 dark:text-slate-200! dark:hover:bg-white/5!"
                  />
                ) : null}
              </div>

              {/* Ubicación organizacional */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField
                  label="Sucursal"
                  value={
                    profile.branch_code || profile.branch_name || "No asignada"
                  }
                  description={
                    profile.branch_code
                      ? profile.branch_name || undefined
                      : undefined
                  }
                  icon={
                    <MapPin
                      size={14}
                      className="text-slate-500 dark:text-slate-400"
                    />
                  }
                />

                <DetailField
                  label="Área y centro de costo"
                  value={profile.area_name || "No asignada"}
                  description={profile.cost_center_name || undefined}
                  icon={
                    <Building2
                      size={14}
                      className="text-slate-500 dark:text-slate-400"
                    />
                  }
                />
              </div>

              <hr className="border-slate-200/80 dark:border-neutral-700/80" />

              {/* Lista de módulos del perfil */}
              <div className="flex flex-col gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Módulos habilitados ({profile.modules.length})
                </span>

                {profile.modules.length === 0 ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Sin módulos asignados en este perfil.
                  </span>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {profile.modules.map((mod) => (
                      <div
                        key={`${profile.profile_id}-${mod.module_id}-${mod.role_id}`}
                        className="flex items-center justify-between gap-2 rounded-lg bg-slate-100/80 px-3.5 py-2.5 dark:bg-white/[0.04]"
                      >
                        <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {mod.module_name}
                        </span>
                        <Badges
                          label={mod.role_name}
                          color={USER_BADGE_COLORS.info}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ),
        };
      }),
    [profiles, companyLogoById, companyId, canManageOtherProfiles, onEditProfile, user],
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="5xl"
      mobileFullScreen
      panelClassName="flex flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {detailQuery.isPending && isOpen ? (
        <Loader title="Cargando detalle y perfiles..." />
      ) : null}

      {user ? (
        <>
          {/* Header compacto de identidad + identificación */}
          <div className="flex shrink-0 flex-col gap-2.5 pr-9 sm:flex-row sm:items-center sm:justify-between sm:pr-10">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar
                label={displayFullName || displayUserName || "U"}
                pictureUrl={displayPictureUrl ?? undefined}
                hasLabel={false}
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="m-0 text-[15px] sm:text-lg font-bold leading-tight text-slate-900 dark:text-white">
                  {displayFullName || displayUserName || "Detalle de usuario"}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                  {displayUserName ? <span>@{displayUserName}</span> : null}
                  {displayEmail ? (
                    <span className="inline-flex items-center gap-1 break-all">
                      <Mail size={11} className="shrink-0" />
                      {displayEmail}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                    <IdCard size={12} className="shrink-0 text-slate-400" />
                    {displayId || "Sin identificación"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {statusInfo ? (
                <Badges label={statusInfo.label} color={statusInfo.color} />
              ) : null}
              {userTypeInfo ? (
                <Badges label={userTypeInfo.label} color={userTypeInfo.color} />
              ) : null}
              <div className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline
                      ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]"
                      : "bg-slate-400 dark:bg-slate-500"
                  }`}
                />
                <Badges label={sessionBadge.label} color={sessionBadge.color} />
              </div>
            </div>
          </div>

          <hr className="my-3 sm:my-4 shrink-0 border-slate-200 dark:border-neutral-700" />

          <ScrollArea contentClassName="pb-3 pr-0.5 sm:pr-1">
            <section className="flex flex-col gap-3.5 sm:gap-4">
              {/* Barra superior de perfiles */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    size={16}
                    className="text-slate-700 dark:text-white"
                  />
                  <h4 className="m-0 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Perfiles por empresa ({profiles.length})
                  </h4>
                </div>

                {canManageOtherProfiles &&
                onAssignProfile &&
                !detailQuery.isPending ? (
                  <Button
                    type="button"
                    size="giant"
                    label="Asignar otro perfil"
                    icon={<Plus size={16} />}
                    onClick={() => onAssignProfile(user, existingCompanyIds)}
                    className={`${primaryButtonClassName} w-full! sm:w-auto! px-5! text-xs! sm:text-sm!`}
                  />
                ) : null}
              </div>

              {profiles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-neutral-600 dark:text-slate-400">
                  {detailQuery.isError
                    ? "No se pudo cargar el detalle de perfiles desde el servidor."
                    : "Este usuario aún no tiene perfiles asignados en ninguna empresa."}
                </div>
              ) : (
                <Slider
                  items={sliderItems}
                  activeIndex={activeIndex}
                  onIndexChange={setActiveIndex}
                />
              )}
            </section>
          </ScrollArea>

          <div className="mt-2 shrink-0 border-t border-slate-200 pt-3 sm:pt-4 dark:border-neutral-700 flex justify-end">
            <Button
              type="button"
              size="giant"
              label="Cerrar"
              icon={<X size={16} />}
              onClick={onClose}
              className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
            />
          </div>
        </>
      ) : null}
    </Modal>
  );
}
