import dayjs from "dayjs";
import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import {
  getMonthName,
  POLICY_STATUS,
  type PolicyStatus,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";

export const getPolicyStatus = (
  policy: Pick<DepreciationPolicyResponse, "effective_from" | "effective_to">,
  today: string = dayjs().format("YYYY-MM-DD"),
): PolicyStatus => {
  if (policy.effective_to && policy.effective_to < today) return POLICY_STATUS.ENDED;
  if (policy.effective_from > today) return POLICY_STATUS.SCHEDULED;
  return POLICY_STATUS.ACTIVE;
};

export const formatPeriodLabel = (year: number, month: number): string =>
  `${getMonthName(month)} ${year}`;

export const formatNio = (value: number): string => formatCurrency(value, "NIO");
