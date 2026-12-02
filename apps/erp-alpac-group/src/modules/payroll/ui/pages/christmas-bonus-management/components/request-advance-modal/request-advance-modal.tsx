import {
  Button,
  DatePicker,
  Dropdown,
  InputText,
  Modal,
} from "@alpac/design-system";
import { CurrencyCodeOptions, type CurrencyCode } from "@app/core/enums/currency.enum";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetAdvancePreviewRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-advance-preview.request";
import type { RequestAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/request-advance.request";
import type { GetCollaboratorProfileDetailsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborator-profile.response";
import { useChristmasBonusAdvance } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusAdvance";
import { toDateOnly } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/date-input";
import { AdvancePreviewSummary } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advance-preview-summary/advance-preview-summary";
import type {
  RequestAdvanceFormValues,
  RequestAdvanceModalProps,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/request-advance-modal/request-advance-modal.types";
import {
  christmasBonusDropdownClassName,
  christmasBonusInputClassName,
  christmasBonusLabelClassName,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import {
  getCurrentCycleStart,
  isDateInCurrentCycle,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { CollaboratorSearchForm } from "@app/modules/payroll/ui/pages/permissions/components/collaborator-search-form/collaborator-search-form";
import { CollaboratorSummary } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/collaborator-summary";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import dayjs from "dayjs";
import { AnimatePresence, m } from "framer-motion";
import { CheckIcon, X, XIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch, type SubmitHandler } from "react-hook-form";

const formTransition = {
  opacity: { duration: 0.35, ease: "easeOut" as const },
  y: { duration: 0.3, ease: "easeOut" as const },
};

const DEFAULT_VALUES: RequestAdvanceFormValues = {
  currency: "NIO",
  amount: "",
  cutoff_date: "",
};

const CURRENCY_PREFIX: Record<CurrencyCode, string> = {
  NIO: "C$",
  USD: "US$",
};

export const RequestAdvanceModal = ({
  isOpen,
  onClose,
  onRequestError,
  onRequestSuccess,
}: RequestAdvanceModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { handleRequestError, handleCloseAlert, InlineAlertComponent } =
    useAlertState();

  const [foundCollaborator, setFoundCollaborator] =
    useState<GetCollaboratorProfileDetailsResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<RequestAdvanceFormValues>({
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const currency = useWatch({ control, name: "currency" });
  const cutoffDate = useWatch({ control, name: "cutoff_date" });

  const collaboratorId = foundCollaborator?.collaborator_id;

  const advancePreviewFilters = useMemo<GetAdvancePreviewRequest | undefined>(() => {
    if (!isOpen || !collaboratorId || !companyId || !moduleCode) {
      return undefined;
    }

    return {
      company_id: companyId,
      module_code: moduleCode,
      collaborator_id: collaboratorId,
      ...(isDateInCurrentCycle(cutoffDate) && { cutoff_date: cutoffDate }),
    };
  }, [isOpen, collaboratorId, companyId, moduleCode, cutoffDate]);

  const { GetAdvancePreview, RequestAdvance } = useChristmasBonusAdvance({
    advancePreviewFilters,
  });

  const preview = GetAdvancePreview.data;
  const isPreviewLoading =
    GetAdvancePreview.isLoading || GetAdvancePreview.isFetching;
  const isEligible = Boolean(preview?.is_eligible);

  const availableCap = useMemo(() => {
    if (!preview) return 0;
    return currency === "USD" ? preview.available_cap_usd : preview.available_cap_nio;
  }, [preview, currency]);

  const resetAll = useCallback(() => {
    setFoundCollaborator(null);
    setIsSearching(false);
    handleCloseAlert();
    reset(DEFAULT_VALUES);
  }, [handleCloseAlert, reset]);

  useEffect(() => {
    if (!GetAdvancePreview.error) return;

    const mapped = getMappedError(GetAdvancePreview.error as unknown as ApiErrorResponse);
    handleRequestError(
      mapped.description || "No se pudo consultar el tope disponible del colaborador.",
    );
  }, [GetAdvancePreview.error, getMappedError, handleRequestError]);

  useEffect(() => {
    if (getValues("amount")) {
      void trigger("amount");
    }
  }, [availableCap, currency, getValues, trigger]);

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleClearCollaborator = () => {
    resetAll();
  };

  const onSubmit: SubmitHandler<RequestAdvanceFormValues> = async (values) => {
    if (!foundCollaborator?.collaborator_id || !isEligible) return;

    const payload: RequestAdvanceRequest = {
      company_id: companyId,
      module_code: moduleCode,
      collaborator_id: foundCollaborator.collaborator_id,
      amount: Number(Number(values.amount).toFixed(2)),
      currency: values.currency,
      ...(values.cutoff_date && { cutoff_date: values.cutoff_date }),
    };

    try {
      await RequestAdvance.mutateAsync(payload);
      onRequestSuccess?.("Adelanto de aguinaldo solicitado exitosamente");
      handleClose();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description ||
          "No se pudo solicitar el adelanto. Intente de nuevo.",
      );
      void GetAdvancePreview.refetch();
    }
  };

  const validateAmount = (value: string) => {
    const amount = Number(value);

    if (!value || Number.isNaN(amount)) return "El monto es requerido";
    if (amount <= 0) return "El monto debe ser mayor a 0";
    if (Math.round(amount * 100) / 100 !== amount) {
      return "El monto admite máximo 2 decimales";
    }
    if (amount > availableCap) {
      return `El monto no puede exceder el tope de ${formatCurrency(availableCap, currency)}`;
    }

    return true;
  };

  const canSubmit =
    !RequestAdvance.isPending &&
    !isPreviewLoading &&
    !GetAdvancePreview.isError &&
    isEligible;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      variant="form"
      title="Solicitar adelanto de aguinaldo"
      size="4xl"
      panelClassName={[
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {!foundCollaborator ? (
            <m.section
              key="request-advance-search"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={formTransition}
              className="flex flex-col gap-3"
            >
              <CollaboratorSearchForm
                label="Buscar por número de cédula"
                onSuccess={(collaborator) => {
                  setFoundCollaborator(collaborator);
                  setIsSearching(false);
                }}
                onError={() => {
                  setIsSearching(false);
                  setFoundCollaborator(null);
                }}
                onSearchStart={() => {
                  setIsSearching(true);
                }}
              />
            </m.section>
          ) : (
            <m.form
              key="request-advance-form"
              id="request-advance-form"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={formTransition}
              className="relative flex flex-col gap-5"
              onSubmit={handleSubmit(onSubmit)}
            >
              <section className="flex flex-col gap-3">
                <div className="relative flex w-full flex-row items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <CollaboratorSummary
                      fullName={foundCollaborator.full_name ?? ""}
                      workPosition={foundCollaborator.work_position ?? ""}
                      isFullNameLoading={isSearching}
                      isWorkPositionLoading={isSearching}
                    />
                  </div>

                  <div className="group flex items-center">
                    <button
                      type="button"
                      className="rounded-full p-1.5 text-slate-700 transition-all hover:bg-slate-300 hover:text-slate-900 dark:text-white dark:hover:bg-white/15 dark:hover:text-white"
                      onClick={handleClearCollaborator}
                      disabled={RequestAdvance.isPending}
                      aria-label="Quitar colaborador"
                    >
                      <X size={20} />
                    </button>
                    <div className="pointer-events-none absolute -top-10 right-0 z-50 mt-2 rounded bg-slate-800 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                      Quitar colaborador
                    </div>
                  </div>
                </div>
              </section>

              {InlineAlertComponent}

              <section className="flex flex-col gap-3">
                <AdvancePreviewSummary preview={preview} isLoading={isPreviewLoading} />
              </section>

              {isEligible && (
                <section className="grid grid-cols-1 gap-6 pb-6 sm:grid-cols-3">
                  <Controller
                    name="currency"
                    control={control}
                    rules={{ required: "La moneda es requerida" }}
                    render={({ field }) => (
                      <Dropdown
                        label="Moneda"
                        appearance="dark"
                        isRequired
                        placeholder="Seleccionar moneda"
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                        options={CurrencyCodeOptions}
                        labelClassName={christmasBonusLabelClassName}
                        valueClassName={christmasBonusLabelClassName}
                        className={christmasBonusDropdownClassName}
                        error={errors.currency?.message}
                      />
                    )}
                  />

                  <InputText
                    label="Monto del adelanto"
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    isRequired
                    prefixNode={CURRENCY_PREFIX[currency]}
                    placeholder="0.00"
                    className={christmasBonusInputClassName}
                    labelClassName={christmasBonusLabelClassName}
                    errorVariant="tooltip"
                    error={errors.amount?.message}
                    {...register("amount", { validate: validateAmount })}
                  />

                  <Controller
                    name="cutoff_date"
                    control={control}
                    rules={{
                      validate: (value) =>
                        !value ||
                        isDateInCurrentCycle(value) ||
                        "La fecha debe estar dentro del ciclo vigente y no ser futura",
                    }}
                    render={({ field }) => (
                      <DatePicker
                        label="Fecha de corte (opcional)"
                        labelAbove
                        fieldWidth="large"
                        disableFuture
                        minDate={getCurrentCycleStart()}
                        className={christmasBonusInputClassName}
                        labelClassName={christmasBonusLabelClassName}
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(value) => field.onChange(toDateOnly(value))}
                        error={errors.cutoff_date?.message}
                        slotProps={{
                          popper: {
                            disablePortal: false,
                            sx: { zIndex: 2000 },
                          },
                        }}
                      />
                    )}
                  />
                </section>
              )}
            </m.form>
          )}
        </AnimatePresence>

        {foundCollaborator && (
          <div className="-mx-4 -mb-4 mt-0 shrink-0 border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6 rounded-b-xl">
            <div className="flex w-full flex-wrap justify-end gap-3">
              <Button
                type="button"
                size="giant"
                label="Cancelar"
                className={`${christmasBonusSecondaryButtonClassName} w-auto!`}
                icon={<XIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={RequestAdvance.isPending}
                onClick={handleClose}
              />
              <Button
                type="submit"
                size="giant"
                label="Solicitar adelanto"
                className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
                icon={<CheckIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={!canSubmit}
                isLoading={RequestAdvance.isPending}
                onClick={handleSubmit(onSubmit)}
              />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
