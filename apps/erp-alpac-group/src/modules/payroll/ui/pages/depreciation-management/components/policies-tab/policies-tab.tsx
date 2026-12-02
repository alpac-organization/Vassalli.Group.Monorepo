import { Alert, Pagination } from "@alpac/design-system";
import { useCallback, useMemo, useState } from "react";
import type { DepreciationPolicyStatusFilter } from "@app/modules/payroll/domain/ApiContract/Requests/depreciation-requests/get-branch-depreciation-policies.request";
import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { DepreciationFilters } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-filters/depreciation-filters";
import { PoliciesTable } from "@app/modules/payroll/ui/pages/depreciation-management/components/policies-table/policies-table";
import { RegisterPolicyModal } from "@app/modules/payroll/ui/pages/depreciation-management/components/register-policy-modal/register-policy-modal";
import {
  ALL_OPTION_VALUE,
  DEPRECIATION_PAGE_SIZE,
  POLICY_STATUS_FILTER_OPTIONS,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import type {
  DepreciationFilterValues,
  DepreciationTabProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

export const PoliciesTab = ({
  branchOptions,
  branchId,
  onBranchChange,
}: DepreciationTabProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [statusFilter, setStatusFilter] = useState(ALL_OPTION_VALUE);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [policyToEdit, setPolicyToEdit] = useState<DepreciationPolicyResponse | null>(null);

  const policiesPayload = useMemo(
    () =>
      branchId
        ? {
            company_id: companyId,
            module_code: moduleCode,
            branch_id: branchId,
            page_number: pageNumber,
            page_size: DEPRECIATION_PAGE_SIZE,
            ...(statusFilter !== ALL_OPTION_VALUE && {
              status: statusFilter as DepreciationPolicyStatusFilter,
            }),
          }
        : undefined,
    [companyId, moduleCode, branchId, pageNumber, statusFilter],
  );

  const { GetBranchPolicies } = useDepreciation({ policiesPayload });

  const handleApplyFilters = useCallback(
    (values: DepreciationFilterValues) => {
      onBranchChange(values.branch_id);
      setStatusFilter(values.status);
      setPageNumber(1);
    },
    [onBranchChange],
  );

  const handleClearFilters = useCallback(() => {
    setStatusFilter(ALL_OPTION_VALUE);
    setPageNumber(1);
  }, []);

  const listErrorDescription = GetBranchPolicies.error
    ? getMappedError(GetBranchPolicies.error).description
    : null;

  return (
    <div className="flex flex-col gap-4">
      {(GetBranchPolicies.isLoading || GetBranchPolicies.isFetching) && (
        <Loader title="Cargando políticas de depreciación..." />
      )}

      <DepreciationFilters
        description="Filtra las políticas por sucursal y estado"
        registerLabel="Registrar política"
        branchOptions={branchOptions}
        statusOptions={POLICY_STATUS_FILTER_OPTIONS}
        branchId={branchId}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        onRegister={() => setIsRegisterOpen(true)}
      />

      {listErrorDescription && (
        <Alert type="error" title="Error" message={listErrorDescription} />
      )}

      <PoliciesTable
        data={GetBranchPolicies.data?.data ?? []}
        onEdit={setPolicyToEdit}
        pagination={
          <Pagination
            currentPage={GetBranchPolicies.data?.page_number ?? pageNumber}
            pageSize={GetBranchPolicies.data?.page_size ?? DEPRECIATION_PAGE_SIZE}
            totalRecords={GetBranchPolicies.data?.total ?? 0}
            onPageChange={setPageNumber}
            disabled={GetBranchPolicies.isFetching}
          />
        }
      />

      <RegisterPolicyModal
        isOpen={isRegisterOpen || policyToEdit !== null}
        onClose={() => {
          setIsRegisterOpen(false);
          setPolicyToEdit(null);
        }}
        branchOptions={branchOptions}
        branchId={branchId}
        policy={policyToEdit}
        onRequestSuccess={handleRequestSuccess}
        onRequestError={handleRequestError}
      />

      {AlertComponent}
    </div>
  );
};
