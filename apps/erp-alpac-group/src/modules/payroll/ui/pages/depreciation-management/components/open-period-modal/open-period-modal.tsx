import { Button, Dropdown, Modal } from "@alpac/design-system";
import dayjs from "dayjs";
import { useEffect } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import {
  disciplinaryDropdownClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { MONTH_OPTIONS } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import type {
  OpenPeriodFormValues,
  OpenPeriodModalProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/open-period-modal/open-period-modal.types";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

const buildDefaultValues = (branchId: string): OpenPeriodFormValues => ({
  branch_id: branchId,
  month: String(dayjs().month() + 1),
});

export const OpenPeriodModal = ({
  isOpen,
  onClose,
  branchOptions,
  branchId,
  onRequestSuccess,
  onRequestError,
}: OpenPeriodModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { OpenPeriod } = useDepreciation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<OpenPeriodFormValues>({
    mode: "onChange",
    defaultValues: buildDefaultValues(branchId),
  });

  useEffect(() => {
    if (isOpen) reset(buildDefaultValues(branchId));
  }, [isOpen, branchId, reset]);

  const onSubmit: SubmitHandler<OpenPeriodFormValues> = async (values) => {
    try {
      await OpenPeriod.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        branch_id: values.branch_id,
        year: dayjs().year(),
        month: Number(values.month),
      });
      onRequestSuccess?.("Período de depreciación abierto exitosamente");
      onClose();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description || "No se pudo abrir el período. Intente de nuevo.",
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="form"
      size="3xl"
      title="Abrir período de depreciación"
      description={`Se abrirá en el año ${dayjs().year()}. Solo puede haber un período abierto por sucursal y deben abrirse en orden consecutivo`}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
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

          <div>
            <Controller
              name="month"
              control={control}
              rules={{ required: "Debe seleccionar un mes" }}
              render={({ field }) => (
                <Dropdown
                  label="Mes"
                  isRequired
                  appearance="dark"
                  placeholder="Seleccione..."
                  value={field.value}
                  onChange={(value) => field.onChange(String(value))}
                  options={MONTH_OPTIONS}
                  error={errors.month?.message}
                  labelClassName={disciplinaryLabelClassName}
                  valueClassName={disciplinaryLabelClassName}
                  className={disciplinaryDropdownClassName}
                />
              )}
            />
          </div>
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
            label="Abrir período"
            styles={{ width: "max-content" }}
            disabled={!isValid || OpenPeriod.isPending}
            isLoading={OpenPeriod.isPending}
            className={disciplinaryPrimaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
};
