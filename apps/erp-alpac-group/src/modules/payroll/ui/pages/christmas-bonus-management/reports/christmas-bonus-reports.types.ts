import type { ReactNode } from "react";

export type ChristmasBonusReportFormat = "pdf" | "excel";

export type ChristmasBonusFilterItem = {
  key: string;
  label: string;
  value: string;
};

export type ChristmasBonusReportOption = {
  id: string;
  label: string;
  description: string;
  formats: readonly ChristmasBonusReportFormat[];
  appliedFilters: ChristmasBonusFilterItem[];
  ignoredFilters: ChristmasBonusFilterItem[];
  extra?: ReactNode;
};

export type ChristmasBonusReportSelection = {
  reportId: string;
  formats: ChristmasBonusReportFormat[];
};
