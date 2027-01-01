import type {
  UserStatusValue,
  UserTypeValue,
} from "@app/modules/users/domain/api-contract/users.types";

export const USER_STATUS_BADGE_VARIANTS: Record<
  UserStatusValue,
  { label: string; color: string }
> = {
  Active: {
    label: "Activo",
    color:
      "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/40",
  },
  Inactive: {
    label: "Eliminado",
    color:
      "bg-slate-500/15 text-slate-700 border border-slate-500/30 dark:text-slate-300 dark:border-slate-400/40",
  },
  Locked: {
    label: "Bloqueado",
    color:
      "bg-red-500/15 text-red-700 border border-red-500/30 dark:text-red-300 dark:border-red-400/40",
  },
};

export const USER_BADGE_COLORS = {
  neutral:
    "bg-slate-500/15 text-slate-700 border border-slate-500/30 dark:text-slate-300 dark:border-slate-400/40",
  info: "bg-blue-500/15 text-blue-700 border border-blue-500/30 dark:text-blue-300 dark:border-blue-400/40",
  primary:
    "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/40",
  warning:
    "bg-amber-500/15 text-amber-700 border border-amber-500/30 dark:text-amber-300 dark:border-amber-400/40",
  danger:
    "bg-red-500/15 text-red-700 border border-red-500/30 dark:text-red-300 dark:border-red-400/40",
} as const;

export function resolveUserStatusBadge(status?: string | null) {
  if (status && status in USER_STATUS_BADGE_VARIANTS) {
    return USER_STATUS_BADGE_VARIANTS[status as UserStatusValue];
  }

  return {
    label: status || "Desconocido",
    color: USER_BADGE_COLORS.neutral,
  };
}

export function resolveUserTypeBadge(userType?: UserTypeValue | string | null) {
  if (userType === "EmployeeSelfService") {
    return {
      label: "Autoservicio",
      color:
        "bg-amber-500/15 text-amber-700 border border-amber-500/30 dark:text-amber-300 dark:border-amber-400/40",
    };
  }

  return {
    label: "Usuario ERP",
    color: USER_BADGE_COLORS.info,
  };
}

export function resolveSessionStatusBadge(isOnline?: boolean) {
  if (isOnline) {
    return {
      label: "En línea",
      color:
        "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/40",
    };
  }

  return {
    label: "Desconectado",
    color: USER_BADGE_COLORS.neutral,
  };
}

export function formatRelativeSessionTime(isoDate?: string | null): string {
  if (!isoDate) return "Sin inicios de sesión";

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Sin inicios de sesión";

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return "Hace un momento";

  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return "Hace un momento";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} ${hours === 1 ? "hora" : "horas"}`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `Hace ${days} ${days === 1 ? "día" : "días"}`;

  const months = Math.floor(days / 30);
  if (months < 12) return `Hace ${months} ${months === 1 ? "mes" : "meses"}`;

  const years = Math.floor(months / 12);
  return `Hace ${years} ${years === 1 ? "año" : "años"}`;
}
