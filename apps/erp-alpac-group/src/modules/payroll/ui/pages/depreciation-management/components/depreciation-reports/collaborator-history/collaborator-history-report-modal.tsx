import { Button, Dropdown, InputText, Modal } from "@alpac/design-system";
import { useEffect, useState } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetCollaboratorProfileDetailsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborator-profile.response";
import type { DepreciationPaymentStatusEnum } from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { CollaboratorHistoryPdfDocument } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/collaborator-history/collaborator-history-pdf-document";
import type {
  CollaboratorHistoryFormValues,
  CollaboratorHistoryReportModalProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/collaborator-history/collaborator-history-report-modal.types";
import {
  buildFilterLines,
  buildPdfMeta,
  openPdfInNewTab,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.utils";
import {
  ALL_OPTION_VALUE,
  PAYMENT_STATUS_FILTER_OPTIONS,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import {
  disciplinaryDropdownClassName,
  disciplinaryInputClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { CollaboratorSearchForm } from "@app/modules/payroll/ui/pages/permissions/components/collaborator-search-form/collaborator-search-form";
import { CollaboratorSummary } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/collaborator-summary";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

const DEFAULT_VALUES: CollaboratorHistoryFormValues = {
  year: "",
  payment_status: ALL_OPTION_VALUE,
};

export const CollaboratorHistoryReportModal = ({
  isOpen,
  onClose,
}: CollaboratorHistoryReportModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestError, handleRequestWarning, handleCloseAlert } =
    useAlertState();
  const { FetchCollaboratorHistory } = useDepreciation();

  const [collaborator, setCollaborator] =
    useState<GetCollaboratorProfileDetailsResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CollaboratorHistoryFormValues>({
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!isOpen) return;
    reset(DEFAULT_VALUES);
    setCollaborator(null);
    handleCloseAlert();
  }, [isOpen, reset, handleCloseAlert]);

  const { onChange: onYearChange, ...yearField } = register("year", {
    validate: (value) =>
      !value || (/^\d{4}$/.test(value) && Number(value) >= 2000) || "Ingrese un año válido (4 dígitos)",
  });

  const onSubmit: SubmitHandler<CollaboratorHistoryFormValues> = async (values) => {
    if (!collaborator?.collaborator_id) return;

    setIsGenerating(true);

    try {
      const hasPaymentFilter = values.payment_status !== ALL_OPTION_VALUE;

      const data = await FetchCollaboratorHistory.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        collaborator_id: collaborator.collaborator_id,
        ...(values.year && { year: Number(values.year) }),
        ...(hasPaymentFilter && {
          payment_status: values.payment_status as DepreciationPaymentStatusEnum,
        }),
      });

      if (data.payments.length === 0) {
        handleRequestWarning("El colaborador no tiene pagos de depreciación para los filtros indicados.");
        return;
      }

      await openPdfInNewTab(
        <CollaboratorHistoryPdfDocument
          {...buildPdfMeta(
            buildFilterLines([
              ["Año", values.year],
              [
                "Estado del pago",
                hasPaymentFilter
                  ? PAYMENT_STATUS_FILTER_OPTIONS.find(
                      (option) => option.value === values.payment_status,
                    )?.label
                  : undefined,
              ],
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="form"
      size="3xl"
      title="Historial por colaborador"
      description="Busque al colaborador y defina los filtros del reporte"
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {AlertComponent}

        {collaborator ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 flex-1">
              <CollaboratorSummary
                fullName={collaborator.full_name ?? ""}
                workPosition={collaborator.work_position ?? ""}
              />
            </div>
            <Button
              type="button"
              size="giant"
              label="Cambiar colaborador"
              styles={{ width: "max-content" }}
              className={disciplinarySecondaryButtonClassName}
              onClick={() => setCollaborator(null)}
            />
          </div>
        ) : (
          <CollaboratorSearchForm
            label="Buscar por número de cédula"
            onSuccess={setCollaborator}
          />
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

          <Controller
            name="payment_status"
            control={control}
            render={({ field }) => (
              <Dropdown
                label="Estado del pago"
                appearance="dark"
                value={field.value}
                onChange={(value) => field.onChange(String(value))}
                options={PAYMENT_STATUS_FILTER_OPTIONS}
                labelClassName={disciplinaryLabelClassName}
                valueClassName={disciplinaryLabelClassName}
                className={disciplinaryDropdownClassName}
              />
            )}
          />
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
            disabled={!collaborator || !isValid || isGenerating}
            isLoading={isGenerating}
            className={disciplinaryPrimaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
};
