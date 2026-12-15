import type { PayrollPeriodItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-periods";

export type PeriodsYearCount = {
  count: number;
  isExact: boolean;
};

const yearOf = (date: string): number => Number(date.slice(0, 4));

export function countPeriodsInYear(
  periods: readonly Pick<PayrollPeriodItem, "end_date">[],
  year: number,
  hasNextPage: boolean,
): PeriodsYearCount {
  const count = periods.filter((period) => yearOf(period.end_date) === year)
    .length;
  const reachedPreviousYear = periods.some(
    (period) => yearOf(period.end_date) < year,
  );

  return { count, isExact: !hasNextPage || reachedPreviousYear };
}

export const formatPeriodsCount = (count: number, isExact: boolean): string =>
  isExact ? String(count) : `${count}+`;
