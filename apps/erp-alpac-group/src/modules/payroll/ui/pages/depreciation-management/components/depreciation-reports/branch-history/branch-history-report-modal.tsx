import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { useEffect, useState } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type {
  DepreciationPaymentStatusEnum,
  DepreciationPeriodStatusEnum,
} from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { BranchHistoryPdfDocument } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/branch-history/branch-history-pdf-document";
import type {
  BranchHistoryFormValues,
  BranchHistoryReportModalProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/branch-history/branch-history-report-modal.types";
import {
  buildFilterLines,
  buildPdfMeta,
  openPdfInNewTab,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.utils";
import {
  ALL_OPTION_VALUE,
  MONTH_FILTER_OPTIONS,
  PAYMENT_STATUS_FILTER_OPTIONS,
  PERIOD_STATUS_FILTER_OPTIONS,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import {
  disciplinaryDropdownClassName,
  disciplinaryInputClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { EnumType } from "@app/shared/types/enum.type";

const buildDefaultValues = (branchId: string): BranchHistoryFormValues => ({
  branch_id: branchId,
  year: "",
  month: ALL_OPTION_VALUE,
  period_status: ALL_OPTION_VALUE,
  payment_status: ALL_OPTION_VALUE,
});

const isFiltered = (value: string): boolean => value !== ALL_OPTION_VALUE;

const selectedLabel = (options: EnumType[], value: string): string | undefined =>
  isFiltered(value)
    ? options.find((option) => String(option.value) === value)?.label
    : undefined;

export const BranchHistoryReportModal = ({
  isOpen,
  onClose,
  branchOptions,
  branchId,
}: BranchHistoryReportModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestError, handleRequestWarning, handleCloseAlert } =
    useAlertState();
  const { FetchBranchHistory } = useDepreciation();
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<BranchHistoryFormValues>({
    mode: "onChange",
    defaultValues: buildDefaultValues(branchId),
  });

  useEffect(() => {
    if (isOpen) {
      reset(buildDefaultValues(branchId));
      handleCloseAlert();
    }
  }, [isOpen, branchId, reset, handleCloseAlert]);

  const { onChange: onYearChange, ...yearField } = register("year", {
    validate: (value) =>
      !value || (/^\d{4}$/.test(value) && Number(value) >= 2000) || "Ingrese un año válido (4 dígitos)",
  });

  const onSubmit: SubmitHandler<BranchHistoryFormValues> = async (values) => {
    setIsGenerating(true);

    try {
      const data = await FetchBranchHistory.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        branch_id: values.branch_id,
        ...(values.year && { year: Number(values.year) }),
        ...(isFiltered(values.month) && { month: Number(values.month) }),
        ...(isFiltered(values.period_status) && {
          period_status: values.period_status as DepreciationPeriodStatusEnum,
        }),
        ...(isFiltered(values.payment_status) && {
          payment_status: values.payment_status as DepreciationPaymentStatusEnum,
        }),
      });

      if (data.periods.length === 0) {
        handleRequestWarning("No hay períodos de depreciación para los filtros indicados.");
        return;
      }

      await openPdfInNewTab(
        <BranchHistoryPdfDocument
          {...buildPdfMeta(
            buildFilterLines([
              ["Año", values.year],
              ["Mes", selectedLabel(MONTH_FILTER_OPTIONS, values.month)],
              ["Estado del período", selectedLabel(PERIOD_STATUS_FILTER_OPTIONS, values.period_status)],
              ["Estado del pago", selectedLabel(PAYMENT_STATUS_FILTER_OPTIONS, values.payment_status)],
            ]),
          )}
          data={data}
        />,
      );
      onClose();
    } catch (error) {
      handleRequestError(
        getMappedError(error as ApiErrorResponse).description ||
          "No se pudo generar el reporte. Intente de nuevo.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const renderDropdown = (
    name: "month" | "period_status" | "payment_status",
    label: string,
    options: EnumType[],
  ) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Dropdown
          label={label}
          appearance="dark"
          value={field.value}
          onChange={(value) => field.onChange(String(value))}
          options={options}
          labelClassName={disciplinaryLabelClassName}
          valueClassName={disciplinaryLabelClassName}
          className={disciplinaryDropdownClassName}
        />
      )}
    />
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="form"
      size="3xl"
      title="Historial por sucursal"
      description="Defina los filtros del reporte de depreciación"
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {AlertComponent}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Controller
              name="branch_id"
              control={control}
              rules={{ required: "Debe seleccionar una sucursal" }}
              render={({ field }) => (
                <Dropdown
                  label="Sucursal"
                  isRequired
                  appearance="dark"
                  placeholder="Seleccione..."
                  value={field.value}
                  onChange={(value) => field.onChange(String(value))}
                  options={branchOptions}
                  error={errors.branch_id?.message}
                  labelClassName={disciplinaryLabelClassName}
                  valueClassName={disciplinaryLabelClassName}
                  className={disciplinaryDropdownClassName}
                />
              )}
            />
          </div>

          <InputText
            label="Año (opcional)"
            placeholder="Ej. 2026"
            inputMode="numeric"
            maxLength={4}
            className={disciplinaryInputClassName}
            labelClassName={disciplinaryLabelClassName}
            {...yearField}
            error={errors.year?.message}
            onChange={(event) => {
              event.target.value = event.target.value.replace(/\D/g, "");
              onYearChange(event);
            }}
          />

          {renderDropdown("month", "Mes", MONTH_FILTER_OPTIONS)}
          {renderDropdown("period_status", "Estado del período", PERIOD_STATUS_FILTER_OPTIONS)}
          {renderDropdown("payment_status", "Estado del pago", PAYMENT_STATUS_FILTER_OPTIONS)}
        </div>

        <div className="border-t border-t-slate-300 dark:border-t-neutral-600 -mx-6"></div>

        <div className="flex min-w-0 flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            styles={{ width: "max-content" }}
            className={disciplinarySecondaryButtonClassName}
            onClick={onClose}
          />
          <Button
            type="submit"
            size="giant"
            label="Generar PDF"
            styles={{ width: "max-content" }}
            disabled={!isValid || isGenerating}
            isLoading={isGenerating}
            className={disciplinaryPrimaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
};
