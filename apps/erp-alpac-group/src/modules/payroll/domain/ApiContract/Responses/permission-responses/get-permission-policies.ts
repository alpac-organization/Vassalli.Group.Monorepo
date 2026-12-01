export interface GetPermissionPoliciesResponse {
  permit_type_policy_id: string;
  permit_application_type: string;
  permit_beneficiary_scope: string; // siempre "Own"
  max_amount_days: number | null;
  max_evidence_count: number | null;
  min_evidence_count: number;
  is_active: boolean;
  required_approval_steps: number;
}

export interface PagedPermitTypePoliciesResponse {
  data: GetPermissionPoliciesResponse[];
  page_number: number;
  page_size: number;
  total: number;
}

