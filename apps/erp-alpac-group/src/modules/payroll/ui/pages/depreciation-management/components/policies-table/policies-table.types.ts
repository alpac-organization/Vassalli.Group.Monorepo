import type { ReactNode } from "react";
import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";

export type PolicyTableActions = {
  onEdit: (row: DepreciationPolicyResponse) => void;
};

export type PoliciesTableProps = PolicyTableActions & {
  data: DepreciationPolicyResponse[];
  isLoading?: boolean;
  pagination?: ReactNode;
};
