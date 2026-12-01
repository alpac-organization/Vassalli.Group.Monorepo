import type { CatalogItem } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/get-permission-forms";
import type { GetPermissionPoliciesResponse } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/get-permission-policies";

export type PermissionPolicyFormValues = {
  permit_application_type: string;
  max_amount_days: string;
  required_approval_steps: string;
  requires_evidence: boolean;
  min_evidence_count: string;
  max_evidence_count: string;
};

export type PermissionPolicyFormProps = {
  isPending: boolean;
  permitTypes: CatalogItem[];
  initialValues?: PermissionPolicyFormValues;
  submitLabel: string;
  requireDirty?: boolean;
  onSubmit: (values: PermissionPolicyFormValues) => void;
  onCancel: () => void;
};

export type NewPermissionPolicyModalProps = {
  isOpen: boolean;
  policy?: GetPermissionPoliciesResponse | null;
  onClose: () => void;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
};
