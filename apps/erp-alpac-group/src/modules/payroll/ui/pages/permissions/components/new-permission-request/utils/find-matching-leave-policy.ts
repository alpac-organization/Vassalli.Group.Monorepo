import type { GetPermissionPoliciesResponse } from "@app/modules/payroll/domain/ApiContract/Responses/permission-responses/get-permission-policies";

type FindMatchingLeavePolicyArgs = {
  policies: GetPermissionPoliciesResponse[];
  permitApplicationType: string;
};

export function findMatchingLeavePolicy({
  policies,
  permitApplicationType,
}: FindMatchingLeavePolicyArgs): GetPermissionPoliciesResponse | undefined {
  return policies.find(
    (policy) =>
      policy.is_active &&
      String(policy.permit_application_type) === permitApplicationType,
  );
}
