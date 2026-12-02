import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import type { EnumType } from "@app/shared/types/enum.type";

export type RegisterPolicyModalProps = {
  isOpen: boolean;
  onClose: () => void;
  branchOptions: EnumType[];
  branchId: string;
  policy?: DepreciationPolicyResponse | null;
  onRequestSuccess?: (message: string) => void;
  onRequestError?: (message?: string) => void;
};

export type RegisterPolicyFormValues = {
  branch_id: string;
  deduct_non_working_days: boolean;
  effective_from: string;
  effective_to: string;
};
