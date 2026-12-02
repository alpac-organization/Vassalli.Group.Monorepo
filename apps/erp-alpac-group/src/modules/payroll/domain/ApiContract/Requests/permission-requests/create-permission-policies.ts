import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CreatePermissionPoliciesRequest extends BaseRequest {
  permit_application_type: number;
  is_active?: boolean;
  requires_evidence: boolean;
  min_evidence_count: number;
  max_evidence_count: number | null;
  required_approval_steps: number;
  max_amount_days?: number;
}
