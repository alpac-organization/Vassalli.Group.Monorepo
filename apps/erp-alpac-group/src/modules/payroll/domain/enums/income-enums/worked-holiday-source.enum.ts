import type { EnumType } from "@app/shared/types/enum.type";
import { resolveEnumEntry, resolveEnumValue } from "@app/shared/utils/enum.utils";

export type WorkedHolidaySourceEnumMap = "BiometricClock" | "Manual";

export const WorkedHolidaySourceEnum: Record<
  WorkedHolidaySourceEnumMap,
  EnumType
> = {
  BiometricClock: { value: 1, label: "Reloj Biométrico" },
  Manual: { value: 2, label: "Manual" },
} as const;

const WorkedHolidaySourceBadgeColorByKey: Record<string, string> = {
  BiometricClock:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200 border-purple-200",
  Manual:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 border-blue-200",
};

const WorkedHolidaySourceBadgeColor: Record<number, string> = {
  [WorkedHolidaySourceEnum.BiometricClock.value]:
    WorkedHolidaySourceBadgeColorByKey.BiometricClock,
  [WorkedHolidaySourceEnum.Manual.value]:
    WorkedHolidaySourceBadgeColorByKey.Manual,
};

export function getWorkedHolidaySourceLabel(source: string | number): string {
  return resolveEnumEntry(WorkedHolidaySourceEnum, source)?.label ?? "Desconocido";
}

export function getWorkedHolidaySourceBadgeColor(
  source: string | number,
): string {
  return resolveEnumValue(
    source,
    WorkedHolidaySourceBadgeColorByKey,
    WorkedHolidaySourceBadgeColor,
    "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  );
}
