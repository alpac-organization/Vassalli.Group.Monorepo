import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useLocation, useParams } from "react-router-dom";
import {
  Alert,
  AnimatedAlertWrapper,
  Checkbox,
  Dropdown,
  InputText,
} from "@alpac/design-system";
import { EditableField } from "@app/modules/payroll/ui/pages/collaborator-profile/components/EditableFieldForm";
import {
  currencyLabelToCode,
  currencyRawToLabel,
} from "@app/modules/payroll/ui/pages/collaborator-profile/components/working-information/utils/currency-utils";
import { salaryTypeRawToLabel } from "@app/modules/payroll/ui/pages/collaborator-profile/components/working-information/utils/salary-utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatIsoString } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/date-input";
import { useUpdateWorkInformation } from "@app/modules/payroll/ui/pages/collaborator-profile/components/working-information/utils/update-work-utils";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useJobPositions } from "@app/modules/admin/ui/hooks/job-positions/useJobPositions";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import type { WorkFormData } from "@app/modules/payroll/ui/pages/collaborator-profile/types/profile-details.types";
import type { WorkInformationProps } from "@app/modules/payroll/ui/pages/collaborator-profile/components/working-information/types/work-information.type";
import {
  validateEmail,
  validateNicaraguaPhone,
  formatPhone,
} from "@app/shared/utils/string.utils";
import { normalizeMaritalStatusFromApi } from "@app/modules/payroll/ui/pages/collaborator-profile/components/personal-information/utils/marital-status.utils";
import {
  isValueMissing,
  missingDataInInputClassName,
} from "@app/modules/payroll/ui/pages/collaborator-profile/utils/field-missing-message";
import { BranchSelectModal } from "@app/modules/payroll/ui/pages/collaborator-profile/components/working-information/components/branch-select-modal";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { AddDepreciationModal } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-depreciation-modal/add-depreciation-modal";
import { AddAllowanceModal } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-allowance-modal/add-allowance-modal";
import { AllowanceCodeEnum } from "@app/modules/payroll/domain/enums/allowance-enums/allowance.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import { isOffboardedStatus } from "@app/modules/payroll/domain/enums/collaborator-enums/collaborator-status.enum";
import { Pencil } from "lucide-react";
import type { DepreciationFormValues } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-depreciation-modal/add-depreciation-modal.types";
import type { Allowance } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-allowance-form/add-allowance-form.types";
import type { CurrencyCode } from "@app/core/enums/currency.enum";

type RestrictedCheckboxField = "isTimeClockExempt" | "doesWorkSaturdays";

interface PendingCheckboxConfirm {
  field: RestrictedCheckboxField;
  nextValue: boolean;
  label: string;
}

const RESTRICTED_WORK_CHECKBOXES: ReadonlyArray<{
  name: RestrictedCheckboxField;
  label: string;
  value: string;
}> = [
    {
      name: "isTimeClockExempt",
      label: "¿Exento de marcación?",
      value: "is_time_clock_exempt",
    },
    {
      name: "doesWorkSaturdays",
      label: "¿Trabaja los sábados?",
      value: "does_work_saturdays",
    },
  ];

const defaultInformationWork: WorkFormData = {
  entry_date: "",
  jobPosition: "",
  workArea: "",
  workEmail: "",
  workPhoneNumber: "",
  inssNumber: "",
  bankAccountNumber: "",
  branchName: "",
  salaryAmount: "",
  currency: "",
  salaryType: "",
  isTimeClockExempt: false,
  doesWorkSaturdays: false,
  hasDepreciation: false,
  depreciationAmount: "",
  depreciationCurrency: "",
};

const BRANCH_TRANSFER_DEPRECIATION_WARNING =
  "La depreciación actual se finalizará con el traslado. Para asignarla en la nueva sucursal deberá activarla nuevamente.";

const pencilButtonClasses =
  "h-10.5 w-10.5 sm:h-11.5 sm:w-11.5 flex shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-[#1e2229] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:border-cyan-300 dark:hover:border-blue-600 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 transition-all duration-200";

export const WorkManagementSection = ({ profile }: WorkInformationProps) => {
  const { identification_number: routeIdentification } = useParams();
  const location = useLocation();
  const state = location.state;
  const { companyId, moduleCode, identificationNumber } = useUserStore();

  const targetIdentification = (
    state?.identification_number ??
    routeIdentification ??
    identificationNumber ??
    ""
  ).trim();
  const currentRole = useUserStore().role;
  const canEditRestrictedWorkInfo =
    currentRole === "Administrator" || currentRole === "Manager";
  const canEditDepreciation =
    currentRole === RoleEnum.ADMINISTRATOR && !isOffboardedStatus(profile?.status);
  const canEditTravelExpenses = canEditDepreciation;
  const { GetBranchesQuery: branchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );
  const { data: branches = [] } = branchesQuery;
  const { GetAreasByCompany: areasQuery } = useAreas({
    company_id: companyId ?? "",
    module_code: moduleCode,
  });
  const { GetJobPositionsByCompany: jobPositionsQuery } = useJobPositions({
    company_id: companyId ?? "",
    module_code: moduleCode,
  });
  const { GetCostCentersByBranch: costCentersQuery } = useCostCenters({
    getCostCentersByBranchPayload:
      companyId && moduleCode
        ? { company_id: companyId, module_code: moduleCode }
        : undefined,
  });

  const formValuesWorkInformation = useMemo(() => {
    if (!profile) return defaultInformationWork;
    const w = profile.working_information;
    const s = profile.salary_information;

    return {
      entry_date: formatIsoString(w?.entry_date as string | null),
      jobPosition: w?.job_position ?? "",
      workArea: w?.work_area ?? "",
      workEmail: w?.work_email ?? "",
      workPhoneNumber: formatPhone(w?.work_phone_number ?? ""),
      inssNumber: w?.inss_number ?? "",
      bankAccountNumber: w?.bank_account_number ?? "",
      branchName: w?.branch ?? "",
      salaryAmount: s?.salary != null ? String(s.salary) : "",
      currency: currencyRawToLabel(s?.currency as string | null) ?? "",
      salaryType: salaryTypeRawToLabel(s?.salary_type as string | null) ?? "",
      isTimeClockExempt: profile.is_time_clock_exempt === true,
      doesWorkSaturdays: profile.does_work_saturdays === true,
      hasDepreciation: w?.has_depreciation === true,
      depreciationAmount:
        w?.depreciation_monthly_amount != null
          ? String(w.depreciation_monthly_amount)
          : "",
      depreciationCurrency: currencyRawToLabel(w?.depreciation_currency ?? null),
    };
  }, [profile]);

  const resolvedMaritalStatusCode = useMemo(
    () =>
      normalizeMaritalStatusFromApi(
        profile?.personal_information?.marital_status ?? null,
      ),
    [profile?.personal_information?.marital_status],
  );

  const formMethods = useForm<WorkFormData>({
    mode: "onChange",
    defaultValues: defaultInformationWork,
    values: formValuesWorkInformation,
    resetOptions: { keepDirty: true },
  });

  const {
    handleFieldUpdate,
    handleDepreciationUpdate,
    handleTravelExpensesUpdate,
    alertInfo,
    setAlertInfo,
    isUpdating,
  } = useUpdateWorkInformation({
      companyId,
      moduleCode,
      targetIdentification,
      resolvedMaritalStatusCode,
    });

  const { watch, setValue } = formMethods;

  const [editingFields, setEditingFields] = useState<Record<string, boolean>>({});

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [pendingCheckboxConfirm, setPendingCheckboxConfirm] =
    useState<PendingCheckboxConfirm | null>(null);
  const [depreciationModalOpen, setDepreciationModalOpen] = useState(false);
  const [deactivateDepreciationOpen, setDeactivateDepreciationOpen] =
    useState(false);
  const [travelExpensesModalOpen, setTravelExpensesModalOpen] = useState(false);
  const [selectedCostCenterId, setSelectedCostCenterId] = useState("");
  const [selectedAreaId, setSelectedAreaId] = useState("");
  const [selectedJobPositionId, setSelectedJobPositionId] = useState("");

  const areaOptions = useMemo(
    () =>
      (areasQuery.data ?? []).map((area) => ({
        value: String(area.work_area_id),
        label: area.work_area_name,
      })),
    [areasQuery.data],
  );

  const jobPositionOptions = useMemo(
    () =>
      (jobPositionsQuery.data ?? []).map((position) => ({
        value: String(position.job_position_id),
        label: position.job_position_name,
      })),
    [jobPositionsQuery.data],
  );

  const costCenterOptions = useMemo(
    () =>
      (costCentersQuery.data ?? []).map((center) => ({
        value: String(center.cost_center_id),
        label: center.cost_center_name,
      })),
    [costCentersQuery.data],
  );

  const costCentersMissing =
    !profile?.working_information?.cost_center_id &&
    !profile?.working_information?.cost_center &&
    !selectedCostCenterId;

  useEffect(() => {
    const directCostCenterId = profile?.working_information?.cost_center_id;
    if (directCostCenterId) {
      setSelectedCostCenterId(String(directCostCenterId));
      return;
    }

    const currentCostCenterName = String(
      profile?.working_information?.cost_center ?? "",
    ).trim();
    if (currentCostCenterName) {
      const matched = costCenterOptions.find(
        (opt) => opt.label.trim() === currentCostCenterName,
      );
      setSelectedCostCenterId(matched?.value ?? "");
      return;
    }

    setSelectedCostCenterId("");
  }, [
    profile?.working_information?.cost_center_id,
    profile?.working_information?.cost_center,
    costCenterOptions,
  ]);

  useEffect(() => {
    const currentAreaName = String(
      profile?.working_information?.work_area ?? "",
    ).trim();
    const matched = areaOptions.find(
      (opt) => opt.label.trim() === currentAreaName,
    );
    setSelectedAreaId(matched?.value ?? "");
  }, [profile?.working_information?.work_area, areaOptions]);

  useEffect(() => {
    const currentPositionName = String(
      profile?.working_information?.job_position ??
        profile?.work_position ??
        "",
    ).trim();
    const matched = jobPositionOptions.find(
      (opt) => opt.label.trim() === currentPositionName,
    );
    setSelectedJobPositionId(matched?.value ?? "");
  }, [
    profile?.working_information?.job_position,
    profile?.work_position,
    jobPositionOptions,
  ]);
  const handleEditStart = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: true }));
  const handleEditEnd = (name: string) =>
    setEditingFields((prev) => ({ ...prev, [name]: false }));

  const editableFieldInputClasses = "text-[14px]! font-medium! ml-0.5!";
  const baseInputClasses = `transition-all! duration-200! dark:bg-[#1e2229]! dark:border-slate-600/50! dark:px-3!
                            focus:dark:border-cyan-500/60! focus:dark:ring-2! focus:dark:ring-cyan-500/20!
                            disabled:dark:bg-[#1e2229]! disabled:dark:border-slate-700/50! disabled:px-3! disabled:opacity-100! disabled:shadow-none! disabled:font-medium!
                            min-w-0 w-full max-w-full text-[14px]! font-medium! ml-0.5!`;
  const branchOptions = useMemo(
    () =>
      branches.map((branch) => ({
        value: String(branch.branch_id),
        label: branch.branch_name,
      })),
    [branches],
  );

  const branchName = watch("branchName");
  const hasDepreciation = Boolean(watch("hasDepreciation"));
  const depreciationAmount = watch("depreciationAmount");
  const depreciationCurrencyLabel = watch("depreciationCurrency");
  const depreciationAmountMissing = isValueMissing(depreciationAmount);

  // Valores guardados para precargar el modal al editar la depreciación
  const savedDepreciation = profile?.working_information;
  const depreciationInitialValues =
    savedDepreciation?.depreciation_monthly_amount != null &&
    savedDepreciation.depreciation_currency
      ? {
          depreciation_monthly_amount: savedDepreciation.depreciation_monthly_amount,
          depreciation_currency: savedDepreciation.depreciation_currency,
        }
      : undefined;
  const branchMissing = isValueMissing(branchName);
  const currentBranchId = useMemo(() => {
    const explicitBranchId = String(profile?.working_information?.branch_id ?? "").trim();
    if (explicitBranchId) {
      return explicitBranchId;
    }
    const matchingBranch = branchOptions.find(
      (option) => option.label.trim() === String(branchName ?? "").trim(),
    );
    return matchingBranch?.value ?? null;
  }, [profile?.working_information?.branch_id, branchName, branchOptions]);

  const handleConfirmCheckboxChange = async () => {
    if (!pendingCheckboxConfirm) return;
    const { field, nextValue } = pendingCheckboxConfirm;
    await handleFieldUpdate(field, nextValue);
    setValue(field, nextValue);
    setPendingCheckboxConfirm(null);
  };

  // Marcar abre el modal de captura; desmarcar pide confirmación antes de desactivar.
  const handleDepreciationToggle = (checked: boolean) => {
    if (checked) {
      setDepreciationModalOpen(true);
      return;
    }
    setDeactivateDepreciationOpen(true);
  };

  const handleSaveDepreciation = async (values: DepreciationFormValues) => {
    const isSaved = await handleDepreciationUpdate(values);
    if (isSaved) setDepreciationModalOpen(false);
  };

  const handleConfirmDeactivateDepreciation = async () => {
    const isSaved = await handleDepreciationUpdate(null);
    if (isSaved) setDeactivateDepreciationOpen(false);
  };

  const savedTravelExpenses = profile?.working_information?.travel_expenses ?? [];
  const travelExpenseInitialValues: Allowance[] = useMemo(
    () =>
      savedTravelExpenses.map((item) => ({
        type_income_id: item.type_income_id,
        income_amount: item.amount,
        currency: (String(item.currency).toUpperCase() === "USD" ? "USD" : "NIO") as CurrencyCode,
      })),
    [savedTravelExpenses],
  );

  const handleSaveTravelExpenses = async (values: Allowance[]) => {
    const isSaved = await handleTravelExpensesUpdate(values);
    if (isSaved) setTravelExpensesModalOpen(false);
  };

  return (
    <div className="flex flex-col w-full max-w-full relative min-h-0">
      <AnimatedAlertWrapper open={!!alertInfo}>
        {alertInfo ? (
          <Alert
            type={alertInfo.type}
            title={alertInfo.title}
            message={alertInfo.message}
            showCloseButton
            onClose={() => setAlertInfo(null)}
          />
        ) : null}
      </AnimatedAlertWrapper>

      <BranchSelectModal
        isOpen={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        currentBranchId={currentBranchId}
        options={branchOptions}
        isSaving={isUpdating}
        warningMessage={
          hasDepreciation ? BRANCH_TRANSFER_DEPRECIATION_WARNING : undefined
        }
        onConfirm={async (branchId, branchLabel) => {
          await handleFieldUpdate("branchId", branchId);
          setValue("branchName", branchLabel, { shouldDirty: true });
        }}
      />
      <ConfirmModal
        isOpen={Boolean(pendingCheckboxConfirm)}
        type="APPROVE"
        title="Confirmar actualización"
        buttonActionLabel="Confirmar"
        buttonActionClass="rounded-md! text-white font-normal text-[14px] md:text-[16px] shadow-sm transition-all active:scale-95 whitespace-nowrap bg-alpac-primary-500 dark:bg-alpac-primary-700"
        buttonCancelClass="rounded-md! text-white font-normal text-[14px] md:text-[16px] shadow-sm transition-all active:scale-95 whitespace-nowrap bg-alpac-primary-500 dark:bg-alpac-primary-700"
        isLoading={isUpdating}
        onClose={() => setPendingCheckboxConfirm(null)}
        handleFinalAction={handleConfirmCheckboxChange}
      >
        {pendingCheckboxConfirm && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            ¿Estás seguro de{" "}
            <strong>
              {pendingCheckboxConfirm.nextValue ? "activar" : "desactivar"}
            </strong>{" "}
            la opción <strong>{pendingCheckboxConfirm.label}</strong> para este
            colaborador?
          </p>
        )}
      </ConfirmModal>

      <AddDepreciationModal
        isOpen={depreciationModalOpen}
        initialValues={depreciationInitialValues}
        onClose={() => setDepreciationModalOpen(false)}
        onSubmit={handleSaveDepreciation}
      />
      <AddAllowanceModal
        isOpen={travelExpensesModalOpen}
        initialValues={travelExpenseInitialValues}
        title="Editar viáticos"
        description="Actualice los montos diarios de viáticos asignados al colaborador"
        submitLabel="Guardar viáticos"
        allowEmpty
        isSubmitting={isUpdating}
        onClose={() => setTravelExpensesModalOpen(false)}
        onSubmit={handleSaveTravelExpenses}
      />
      <ConfirmModal
        isOpen={deactivateDepreciationOpen}
        type="APPROVE"
        title="Desactivar depreciación"
        buttonActionLabel="Confirmar"
        buttonActionClass="rounded-md! text-white font-normal text-[14px] md:text-[16px] shadow-sm transition-all active:scale-95 whitespace-nowrap bg-alpac-primary-500 dark:bg-alpac-primary-700"
        buttonCancelClass="rounded-md! text-white font-normal text-[14px] md:text-[16px] shadow-sm transition-all active:scale-95 whitespace-nowrap bg-alpac-primary-500 dark:bg-alpac-primary-700"
        isLoading={isUpdating}
        onClose={() => setDeactivateDepreciationOpen(false)}
        handleFinalAction={handleConfirmDeactivateDepreciation}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ¿Estás seguro de <strong>desactivar</strong> la depreciación de este
          colaborador?
        </p>
      </ConfirmModal>

      <div className="w-full max-w-full mb-8">
        <section className="w-full dark:bg-[#272b34] bg-white border-slate-200 dark:border-neutral-700 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6 flex flex-col gap-8 sm:gap-10">
            <div className="min-w-0">
              <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="min-w-0">
                  <Dropdown
                    appearance="dark"
                    label="Área de Trabajo"
                    labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                    placeholder={
                      profile?.working_information?.work_area ||
                      "Área de trabajo no registrada"
                    }
                    options={areaOptions}
                    value={selectedAreaId || undefined}
                    disabled={!canEditRestrictedWorkInfo || isUpdating}
                    onChange={async (value) => {
                      const nextId = String(value);
                      setSelectedAreaId(nextId);
                      await handleFieldUpdate("areaId", nextId);
                    }}
                    className={`${baseInputClasses} h-11.5! sm:h-11.5! px-3!`}
                    valueClassName="text-white! dark:text-white!"
                  />
                </div>

                <div className="min-w-0">
                  <Dropdown
                    appearance="dark"
                    label="Posición / Cargo"
                    labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                    placeholder={
                      profile?.working_information?.job_position ||
                      profile?.work_position ||
                      "Cargo no registrado"
                    }
                    options={jobPositionOptions}
                    value={selectedJobPositionId || undefined}
                    disabled={!canEditRestrictedWorkInfo || isUpdating}
                    onChange={async (value) => {
                      const nextId = String(value);
                      setSelectedJobPositionId(nextId);
                      await handleFieldUpdate("workPositionId", nextId);
                    }}
                    className={`${baseInputClasses} h-11.5! sm:h-11.5! px-3!`}
                    valueClassName="text-white! dark:text-white!"
                  />
                </div>

                <EditableField
                  name="workPhoneNumber"
                  label="Teléfono de Trabajo"
                  type="tel"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.workPhoneNumber)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={async (name, value) => {
                    const cleanValue = value.replace(/-/g, "");
                    await handleFieldUpdate(name, cleanValue);
                  }}
                  allowEdit={
                    currentRole === "Administrator" ||
                    currentRole === "Operator"
                  }
                  missingMessage="Teléfono de trabajo no registrado"
                  className={editableFieldInputClasses}
                  validation={{
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const formatted = formatPhone(e.target.value);
                      formMethods.setValue("workPhoneNumber", formatted, {
                        shouldValidate: true,
                      });
                    },
                    maxLength: {
                      value: 9,
                      message: "El teléfono no puede exceder 8 dígitos",
                    },
                    validate: validateNicaraguaPhone,
                  }}
                />

                <EditableField
                  name="entry_date"
                  label="Fecha de Inicio"
                  type="date"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.entry_date)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={false}
                  missingMessage="Fecha de inicio no registrada"
                  className={editableFieldInputClasses}
                />

                <div className="min-w-0 sm:col-span-2 lg:col-span-2">
                  <EditableField
                    name="workEmail"
                    label="Correo de Trabajo"
                    type="email"
                    formMethods={formMethods}
                    isEditing={Boolean(editingFields.workEmail)}
                    onEditStart={handleEditStart}
                    onEditEnd={handleEditEnd}
                    onConfirmUpdate={handleFieldUpdate}
                    allowEdit={
                      currentRole === "Operator" ||
                      currentRole === "Administrator"
                    }
                    missingMessage="Correo de trabajo no registrado"
                    className={editableFieldInputClasses}
                    validation={{ validate: validateEmail }}
                  />
                </div>

                <EditableField
                  name="inssNumber"
                  label="Número de INSS"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.inssNumber)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={canEditRestrictedWorkInfo}
                  missingMessage="INSS no registrado"
                  className={editableFieldInputClasses}
                />

                <div className="flex min-w-0 flex-col gap-2 w-full max-w-full">
                  <div className="flex min-w-0 items-start gap-2 sm:gap-2.5">
                    <div className="min-w-0 flex-1 relative">
                      <InputText
                        label="Sucursal"
                        labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                        disabled
                        value={
                          branchMissing ? "Sucursal no registrada" : branchName
                        }
                        className={`${baseInputClasses} ${branchMissing ? missingDataInInputClassName : "text-white! dark:text-white!"}`}
                      />
                    </div>
                    {canEditRestrictedWorkInfo && (
                      <div className="flex shrink-0 gap-2 mt-6 sm:mt-6.5">
                        <button
                          type="button"
                          title="Cambiar sucursal"
                          onClick={() => setBranchModalOpen(true)}
                          className="h-10.5 w-10.5 sm:h-11.5 sm:w-11.5 flex shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/50 bg-white dark:bg-[#1e2229] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:border-cyan-300 dark:hover:border-blue-600 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 transition-all duration-200"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <EditableField
                  name="bankAccountNumber"
                  label="Cuenta Bancaria (Nómina)"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.bankAccountNumber)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={canEditRestrictedWorkInfo}
                  missingMessage="Cuenta bancaria no registrada"
                  className={editableFieldInputClasses}
                />

                <div
                  className={`min-w-0 ${costCentersMissing ? "[&_span]:text-red-600! dark:[&_span]:text-red-400!" : ""}`}
                >
                  <Dropdown
                    appearance="dark"
                    label="Centro de Costo"
                    labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                    placeholder={
                      costCentersMissing
                        ? "Centro de costo no registrado"
                        : "Seleccione un centro de costo"
                    }
                    options={costCenterOptions}
                    value={
                      costCentersMissing ? undefined : selectedCostCenterId
                    }
                    disabled={!canEditRestrictedWorkInfo || isUpdating}
                    onChange={async (value) => {
                      const nextId = String(value);
                      setSelectedCostCenterId(nextId);
                      await handleFieldUpdate("costCenterId", nextId);
                    }}
                    className={`${baseInputClasses} h-11.5! sm:h-11.5! px-3!`}
                    valueClassName="text-white! dark:text-white!"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 sm:col-span-2 lg:col-span-3">
                  {RESTRICTED_WORK_CHECKBOXES.map((checkboxConfig) => (
                    <Controller
                      key={checkboxConfig.name}
                      name={checkboxConfig.name}
                      control={formMethods.control}
                      render={({ field }) => (
                        <Checkbox
                          label={checkboxConfig.label}
                          value={checkboxConfig.value}
                          labelClassName="dark:text-white!"
                          checked={Boolean(field.value)}
                          disabled={isUpdating || !canEditRestrictedWorkInfo}
                          onChange={(e) => {
                            setPendingCheckboxConfirm({
                              field: checkboxConfig.name,
                              nextValue: e.target.checked,
                              label: checkboxConfig.label,
                            });
                          }}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      )}
                    />
                  ))}

                  <Checkbox
                    label="¿Recibe depreciación?"
                    value="has_depreciation"
                    labelClassName="dark:text-white!"
                    checked={hasDepreciation}
                    disabled={isUpdating || !canEditDepreciation}
                    onChange={(e) => handleDepreciationToggle(e.target.checked)}
                    name="hasDepreciation"
                  />
                </div>

                {hasDepreciation && (
                  <>
                    <div className="flex min-w-0 flex-col gap-2 w-full max-w-full">
                      <div className="flex min-w-0 items-start gap-2 sm:gap-2.5">
                        <div className="min-w-0 flex-1 relative">
                          <InputText
                            label="Depreciación mensual"
                            labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                            disabled
                            value={
                              depreciationAmountMissing
                                ? "Depreciación no registrada"
                                : formatCurrency(
                                    Number(depreciationAmount),
                                    currencyLabelToCode(depreciationCurrencyLabel),
                                  )
                            }
                            className={`${baseInputClasses} ${depreciationAmountMissing ? missingDataInInputClassName : "text-white! dark:text-white!"}`}
                          />
                        </div>
                        {canEditDepreciation && (
                          <div className="flex shrink-0 gap-2 mt-6 sm:mt-6.5">
                            <button
                              type="button"
                              title="Editar depreciación"
                              disabled={isUpdating}
                              onClick={() => setDepreciationModalOpen(true)}
                              className={pencilButtonClasses}
                            >
                              <Pencil size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <EditableField
                      name="depreciationCurrency"
                      label="Moneda de depreciación"
                      type="text"
                      formMethods={formMethods}
                      isEditing={Boolean(editingFields.depreciationCurrency)}
                      onEditStart={handleEditStart}
                      onEditEnd={handleEditEnd}
                      onConfirmUpdate={handleFieldUpdate}
                      allowEdit={false}
                      missingMessage="Moneda no registrada"
                      className={editableFieldInputClasses}
                    />
                  </>
                )}

              </div>
            </div>

            <div className="min-w-0 border-t border-slate-200 dark:border-neutral-600 pt-6 sm:pt-8">
              <h3 className="text-[18px]! font-semibold tracking-tight text-slate-800 dark:text-slate-100 mb-8 sm:mb-5">
                Información salarial
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <EditableField
                  name="salaryAmount"
                  label="Salario"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.salaryAmount)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={false}
                  missingMessage="Salario no registrado"
                  className={editableFieldInputClasses}
                  displayFormat={(value) => {
                    if (!value) return "";
                    const currencyCode = currencyLabelToCode(
                      formMethods.watch("currency"),
                    );
                    return formatCurrency(Number(value), currencyCode);
                  }}
                />

                <EditableField
                  name="currency"
                  label="Moneda"
                  type="text"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.currency)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={false}
                  missingMessage="Moneda no registrada"
                  className={editableFieldInputClasses}
                />

                <EditableField
                  name="salaryType"
                  label="Tipo de salario"
                  formMethods={formMethods}
                  isEditing={Boolean(editingFields.salaryType)}
                  onEditStart={handleEditStart}
                  onEditEnd={handleEditEnd}
                  onConfirmUpdate={handleFieldUpdate}
                  allowEdit={false}
                  missingMessage="Tipo de salario no registrado"
                  className={editableFieldInputClasses}
                />
              </div>
            </div>

            <div className="min-w-0 border-t border-slate-200 dark:border-neutral-600 pt-6 sm:pt-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <h3 className="text-[18px]! font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                  Viáticos asignados
                </h3>
                {canEditTravelExpenses && (
                  <button
                    type="button"
                    title="Editar viáticos"
                    disabled={isUpdating}
                    onClick={() => setTravelExpensesModalOpen(true)}
                    className={`${pencilButtonClasses} w-auto! px-3! gap-2 text-[13px] font-medium`}
                  >
                    <Pencil size={15} />
                    <span>Editar viáticos</span>
                  </button>
                )}
              </div>

              {savedTravelExpenses.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Sin viáticos asignados
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {savedTravelExpenses.map((expense) => {
                    const isFixed = expense.income_code === AllowanceCodeEnum.ALW_TRANSPORT_FIXED;
                    return (
                      <div key={expense.type_income_id} className="min-w-0 flex flex-col gap-1">
                        <InputText
                          label={expense.income_title || expense.income_code}
                          labelClassName="text-[13px]! sm:text-[14px]! font-medium! text-white! ml-0.5!"
                          disabled
                          value={formatCurrency(
                            Number(expense.amount),
                            currencyLabelToCode(currencyRawToLabel(expense.currency)),
                          )}
                          className={`${baseInputClasses} text-white! dark:text-white!`}
                        />
                        {isFixed && (
                          <span className="text-[11px] text-slate-400 ml-0.5">
                            Fijo quincenal (no deducible por días)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
