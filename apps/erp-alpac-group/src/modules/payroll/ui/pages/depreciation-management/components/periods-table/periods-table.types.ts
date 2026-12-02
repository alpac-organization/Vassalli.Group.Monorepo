import type { ReactNode } from "react";
import type { DepreciationPeriodResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-period.response";

export type PeriodTableActions = {
  onViewDetail: (row: DepreciationPeriodResponse) => void;
  onClosePeriod: (row: DepreciationPeriodResponse) => void;
};

export type PeriodsTableProps = PeriodTableActions & {
  data: DepreciationPeriodResponse[];
  pagination?: ReactNode;
};
