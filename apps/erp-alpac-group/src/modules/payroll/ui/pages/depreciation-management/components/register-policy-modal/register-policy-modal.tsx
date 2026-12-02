import { Button, Checkbox, DatePicker, Dropdown, Modal } from "@alpac/design-system";
import dayjs from "dayjs";
import { useEffect } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { DepreciationPolicyResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-policy.response";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { toDateOnly } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/date-input";
import {
  disciplinaryDropdownClassName,
  disciplinaryLabelClassName,
  disciplinaryPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import type {
  RegisterPolicyFormValues,
  RegisterPolicyModalProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/register-policy-modal/register-policy-modal.types";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

const buildDefaultValues = (
  branchId: string,
  policy?: DepreciationPolicyResponse | null,
): RegisterPolicyFormValues =>
  policy
    ? {
        branch_id: policy.branch_id,
        deduct_non_working_days: policy.deduct_non_working_days,
        effective_from: policy.effective_from,
        effective_to: policy.effective_to ?? "",
      }
    : {
        branch_id: branchId,
        deduct_non_working_days: false,
        effective_from: "",
        effective_to: "",
      };

export const RegisterPolicyModal = ({
  isOpen,
  onClose,
  branchOptions,
  branchId,
  policy,
  onRequestSuccess,
  onRequestError,
}: RegisterPolicyModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { UpsertPolicy } = useDepreciation();

  const isEditing = Boolean(policy);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isValid, isDirty },
  } = useForm<RegisterPolicyFormValues>({
    mode: "onChange",
    defaultValues: buildDefaultValues(branchId, policy),
  });

  useEffect(() => {
    if (isOpen) reset(buildDefaultValues(branchId, policy));
  }, [isOpen, branchId, policy, reset]);

  const onSubmit: SubmitHandler<RegisterPolicyFormValues> = async (values) => {
    try {
      await UpsertPolicy.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        branch_id: values.branch_id,
        deduct_non_working_days: values.deduct_non_working_days,
        effective_from: values.effective_from,
        effective_to: values.effective_to || null,
      });
      onRequestSuccess?.(
        isEditing
          ? "Política actualizada. Si hay períodos abiertos con pagos generados, vuelva a generar los pagos para reflejar el cambio."
          : "Política de depreciación guardada exitosamente",
      );
      onClose();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description || "No se pudo guardar la política. Intente de nuevo.",
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="form"
      size="3xl"
      title={isEditing ? "Editar política de depreciación" : "Registrar política de depreciación"}
      description={
        isEditing
          ? "La sucursal y la fecha de inicio no se pueden modificar"
          : "Si ya existe una política con la misma fecha de inicio, se actualiza"
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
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
                  disabled={isEditing}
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

          <Controller
            name="effective_from"
            control={control}
            rules={{ required: "La fecha de inicio es requerida" }}
            render={({ field }) => (
              <DatePicker
                fieldWidth="large"
                label="Vigente desde"
                labelAbove
                isRequired
                disabled={isEditing}
                value={field.value ? dayjs(field.value) : null}
                onChange={(value) => field.onChange(toDateOnly(value))}
                error={errors.effective_from?.message}
              />
            )}
          />

          <Controller
            name="effective_to"
            control={control}
            rules={{
              validate: (value) =>
                !value ||
                !getValues("effective_from") ||
                value >= getValues("effective_from") ||
                "La fecha final no puede ser anterior a la inicial",
            }}
            render={({ field }) => (
              <DatePicker
                fieldWidth="large"
                label="Vigente hasta (opcional)"
                labelAbove
                value={field.value ? dayjs(field.value) : null}
                onChange={(value) => field.onChange(toDateOnly(value))}
                slotProps={{ field: { clearable: true } }}
                error={errors.effective_to?.message}
              />
            )}
          />

          <div className="sm:col-span-2">
            <Controller
              name="deduct_non_working_days"
              control={control}
              render={({ field }) => (
                <Checkbox
                  label="Descontar días no laborados"
                  value="deduct_non_working_days"
                  labelClassName="dark:text-white!"
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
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
            label={isEditing ? "Guardar cambios" : "Guardar política"}
            styles={{ width: "max-content" }}
            disabled={!isValid || (isEditing && !isDirty) || UpsertPolicy.isPending}
            isLoading={UpsertPolicy.isPending}
            className={disciplinaryPrimaryButtonClassName}
          />
        </div>
      </form>
    </Modal>
  );
};
