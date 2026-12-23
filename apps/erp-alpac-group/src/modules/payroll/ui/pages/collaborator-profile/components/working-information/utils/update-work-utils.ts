import { useState, useEffect } from "react";
import { useCollaborators } from "@app/modules/payroll/ui/hooks/collaborator/useCollaborators";
import { getErrorMessage } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/get-error-message";
import type {
  UpdateCollaboratorProfileDetailsRequest,
  UpdateWorkingInformationRequest,
} from "@app/modules/payroll/domain/ApiContract/Requests/collaborator-requests/update-collaborator-request";
import type { DepreciationFormValues } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-depreciation-modal/add-depreciation-modal.types";
import type { Allowance } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-allowance-form/add-allowance-form.types";

interface UseUpdateWorkInformationProps {
  companyId?: string;
  moduleCode?: string;
  targetIdentification: string;
  resolvedMaritalStatusCode: number | null;
}

export const useUpdateWorkInformation = ({
  companyId,
  moduleCode,
  targetIdentification,
  resolvedMaritalStatusCode,
}: UseUpdateWorkInformationProps) => {
  const { UpdateCollaboratorProfileDetails } = useCollaborators({});

  const [alertInfo, setAlertInfo] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (alertInfo) {
      const timer = setTimeout(() => setAlertInfo(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [alertInfo]);

  const buildBasePayload =
    (): UpdateCollaboratorProfileDetailsRequest | null => {
      if (!companyId?.trim() || !moduleCode?.trim() || !targetIdentification) {
        setAlertInfo({
          type: "error",
          title: "Error",
          message: "Falta contexto de empresa o identificación.",
        });
        return null;
      }

      return {
        company_id: companyId,
        module_code: moduleCode,
        identification_number: targetIdentification,
        ...(resolvedMaritalStatusCode !== null
          ? {
            personal_information: {
              marital_status: resolvedMaritalStatusCode,
            },
          }
          : {}),
      };
    };

  const persist = async (
    payload: UpdateCollaboratorProfileDetailsRequest,
  ): Promise<boolean> => {
    try {
      await UpdateCollaboratorProfileDetails.mutateAsync(payload);
      setAlertInfo({
        type: "success",
        title: "¡Éxito!",
        message: "Actualizado correctamente.",
      });
      return true;
    } catch (error) {
      setAlertInfo({
        type: "error",
        title: "Error",
        message: getErrorMessage(error) ?? "No se pudo actualizar.",
      });
      return false;
    }
  };

  const mapWorkingField = (
    name: string,
    value: string,
  ): UpdateWorkingInformationRequest | null => {
    switch (name) {
      case "workEmail":
        return { work_email: value.trim() };
      case "workPhoneNumber":
        return { work_phone_number: value.trim() };
      case "branchId":
        return { branch_id: value.trim() };
      case "areaId":
        return { area_id: value.trim() };
      case "workPositionId":
        return { work_position_id: value.trim() };
      case "costCenterId":
        return { cost_center_id: value.trim() };
      case "daem":
        return { daem: value.trim() };
      case "inssNumber":
        return { inss_number: value.trim() };
      case "bankAccountNumber":
        return { bank_account_number: value.trim() };
      default:
        return null;
    }
  };

  const rootBooleanFieldMap: Record<
    string,
    keyof Pick<
      UpdateCollaboratorProfileDetailsRequest,
      "is_time_clock_exempt" | "does_work_saturdays"
    >
  > = {
    isTimeClockExempt: "is_time_clock_exempt",
    doesWorkSaturdays: "does_work_saturdays",
  };

  const handleFieldUpdate = async (
    name: string,
    value: string | boolean,
  ) => {
    const base = buildBasePayload();
    if (!base) return;

    const rootBooleanKey = rootBooleanFieldMap[name];
    if (rootBooleanKey) {
      await persist({
        ...base,
        [rootBooleanKey]: value === true,
      });
      return;
    }

    const working = mapWorkingField(name, String(value));
    if (!working || Object.keys(working).length === 0) return;

    await persist({
      ...base,
      working_information: working,
    });
  };

  const handleDepreciationUpdate = async (
    values: DepreciationFormValues | null,
  ): Promise<boolean> => {
    const base = buildBasePayload();
    if (!base) return false;

    return persist({
      ...base,
      working_information: values
        ? { has_depreciation: true, ...values }
        : { has_depreciation: false },
    });
  };

  const handleTravelExpensesUpdate = async (
    values: Allowance[],
  ): Promise<boolean> => {
    const base = buildBasePayload();
    if (!base) return false;

    return persist({
      ...base,
      working_information: {
        travel_expenses: values.map((item) => ({
          type_income_id: item.type_income_id,
          income_amount: Number(Number(item.income_amount).toFixed(2)),
          currency: item.currency ?? "NIO",
        })),
      },
    });
  };

  return {
    handleFieldUpdate,
    handleDepreciationUpdate,
    handleTravelExpensesUpdate,
    alertInfo,
    setAlertInfo,
    isUpdating: UpdateCollaboratorProfileDetails.isPending,
  };
};
