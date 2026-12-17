import dayjs, { type Dayjs } from "dayjs";

const DATE_FORMAT = "YYYY-MM-DD";

// El ciclo de aguinaldo va del 01/12 al 30/11.
export const getCurrentCycleStart = (today: Dayjs = dayjs()): Dayjs => {
  const startYear = today.month() === 11 ? today.year() : today.year() - 1;
  return dayjs(new Date(startYear, 11, 1));
};

export const getCurrentCycleStartDateOnly = (): string =>
  getCurrentCycleStart().format(DATE_FORMAT);

export const getTodayDateOnly = (): string => dayjs().format(DATE_FORMAT);

// Año del último ciclo cerrado: el ciclo se puede liquidar desde su 30/11.
export const getLastClosedCycleYear = (today: Dayjs = dayjs()): number => {
  const isCycleClosedThisYear =
    today.month() === 11 || (today.month() === 10 && today.date() >= 30);
  return isCycleClosedThisYear ? today.year() : today.year() - 1;
};

export const getClosedCycleYears = (count = 3): number[] => {
  const lastClosedYear = getLastClosedCycleYear();
  return Array.from({ length: count }, (_, index) => lastClosedYear - index);
};

export const getCurrentCycleEndYear = (today: Dayjs = dayjs()): number =>
  getCurrentCycleStart(today).year() + 1;

export const getCycleRangeLabel = (endYear: number): string =>
  `Ciclo ${endYear} (01/12/${endYear - 1} – 30/11/${endYear})`;

// Fecha de corte de un ciclo: su 30/11.
export const getCycleCutoffDateOnly = (endYear: number): string =>
  `${endYear}-11-30`;

// Regla de `cutoff_date` de un adelanto: dentro del ciclo vigente y no futura.
export const isDateInCurrentCycle = (value: string): boolean =>
  Boolean(value) &&
  value >= getCurrentCycleStartDateOnly() &&
  value <= getTodayDateOnly();
