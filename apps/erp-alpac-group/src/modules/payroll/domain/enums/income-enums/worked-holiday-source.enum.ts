import type { EnumType } from "@app/shared/types/enum.type";

export type WorkedHolidaySourceEnumMap = "BiometricClock" | "Manual";

export const WorkedHolidaySourceEnum: Record<
  WorkedHolidaySourceEnumMap,
  EnumType
> = {
  BiometricClock: { value: 1, label: "Reloj Biométrico" },
  Manual: { value: 2, label: "Manual" },
} as const;

export const WorkedHolidaySourceOptions = Object.values(
  WorkedHolidaySourceEnum,
);

export const WorkedHolidaySourceBadgeColorByKey: Record<string, string> = {
  BiometricClock:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200 border-purple-200",
  Manual:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 border-blue-200",
};

export const WorkedHolidaySourceBadgeColor: Record<number, string> = {
  [WorkedHolidaySourceEnum.BiometricClock.value]:
    WorkedHolidaySourceBadgeColorByKey.BiometricClock,
  [WorkedHolidaySourceEnum.Manual.value]:
    WorkedHolidaySourceBadgeColorByKey.Manual,
};

export function getWorkedHolidaySourceLabel(source: string | number): string {
  if (typeof source === "string") {
    const byKey =
      WorkedHolidaySourceEnum[source as WorkedHolidaySourceEnumMap];
    if (byKey) return byKey.label;
  }

  const numericValue = typeof source === "number" ? source : Number(source);
  if (!Number.isNaN(numericValue)) {
    const byValue = WorkedHolidaySourceOptions.find(
      (item) => item.value === numericValue,
    );
    if (byValue) return byValue.label;
  }

  return "Desconocido";
}

export function getWorkedHolidaySourceBadgeColor(
  source: string | number,
): string {
  if (
    typeof source === "string" &&
    WorkedHolidaySourceBadgeColorByKey[source]
  ) {
    return WorkedHolidaySourceBadgeColorByKey[source];
  }

  const numericValue = typeof source === "number" ? source : Number(source);
  if (!Number.isNaN(numericValue) && WorkedHolidaySourceBadgeColor[numericValue]) {
    return WorkedHolidaySourceBadgeColor[numericValue];
  }

  return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200";
}
