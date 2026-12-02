import { Button, DatePicker, Dropdown, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PaySettlementBatchRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement-batch.request";
import type { ChristmasBonusPayBatchResultDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import { toDateOnly } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/date-input";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import type { PaySettlementsBatchModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-settlements-batch-modal/pay-settlements-batch-modal.types";
import { SettlementTotals } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlement-totals/settlement-totals";
import { SkippedGroups } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/skipped-groups/skipped-groups";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusDropdownClassName,
  christmasBonusInputClassName,
  christmasBonusLabelClassName,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import {
  getCycleCutoffDateOnly,
  getLastClosedCycleYear,
  getTodayDateOnly,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { groupSkippedItems } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-settlement.utils";
import { useChristmasBonusFilterOptions } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/use-christmas-bonus-filter-options";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import dayjs from "dayjs";
import { CheckIcon, XIcon } from "lucide-react";
import { useMemo, useState } from "react";

export const PaySettlementsBatchModal = ({
  settlementIds,
  minPaidAt,
  onClose,
  onPaid,
  onRequestError,
}: PaySettlementsBatchModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { branchOptions, closedCycleOptions } = useChristmasBonusFilterOptions();
  const { PaySettlementBatch } = useChristmasBonusSettlement();

  const isSelectionMode = Boolean(settlementIds?.length);

  const [endYear, setEndYear] = useState(String(getLastClosedCycleYear()));
  const [branchId, setBranchId] = useState("all");
  const [paidAt, setPaidAt] = useState(getTodayDateOnly());
  const [result, setResult] = useState<ChristmasBonusPayBatchResultDto | null>(null);

  const today = getTodayDateOnly();
  const minDate = isSelectionMode
    ? (minPaidAt ?? "")
    : getCycleCutoffDateOnly(Number(endYear));

  const paidAtError = !paidAt
    ? "La fecha de pago es requerida"
    : minDate && paidAt < minDate
      ? "La fecha no puede ser anterior al corte"
      : paidAt > today
        ? "La fecha de pago no puede ser futura"
        : undefined;

  const skippedGroups = useMemo(
    () =>
      groupSkippedItems(
        (result?.skipped_items ?? []).map((item) => ({
          name: item.collaborator_fullname,
          reason: item.reason,
          error_code: item.error_code,
        })),
      ),
    [result],
  );

  const handlePay = async () => {
    if (paidAtError) return;

    const payload: PaySettlementBatchRequest = {
      company_id: companyId,
      module_code: moduleCode,
      paid_at: paidAt,
      ...(isSelectionMode
        ? { settlement_ids: settlementIds }
        : {
            end_year: Number(endYear),
            type: "Annual" as const,
            ...(branchId !== "all" && { branch_id: branchId }),
          }),
    };

    try {
      const response = await PaySettlementBatch.mutateAsync(payload);
      setResult(response);
      onPaid?.();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description || "No se pudo realizar el pago masivo. Intente de nuevo.",
      );
    }
  };

  const title = result
    ? "Resultado del pago masivo"
    : isSelectionMode
      ? `Pagar ${settlementIds?.length} liquidación(es) seleccionada(s)`
      : "Pagar todas las liquidaciones de un ciclo";

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="form"
      title={title}
      size="4xl"
      panelClassName={[
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
        {!result ? (
          <>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {isSelectionMode
                ? "Se pagarán las liquidaciones anuales seleccionadas con la fecha indicada."
                : "Se pagarán todas las liquidaciones anuales calculadas del ciclo (y la sucursal, si se elige) con la fecha indicada."}{" "}
              Esta acción registra pagos reales y no se puede deshacer.
            </p>

            <section className="grid grid-cols-1 gap-6 pb-6 sm:grid-cols-3">
              {!isSelectionMode && (
                <>
                  <Dropdown
                    label="Ciclo"
                    appearance="dark"
                    isRequired
                    placeholder="Seleccionar ciclo"
                    value={endYear}
                    onChange={(value) => setEndYear(String(value))}
                    options={closedCycleOptions}
                    labelClassName={christmasBonusLabelClassName}
                    valueClassName={christmasBonusLabelClassName}
                    className={christmasBonusDropdownClassName}
                  />
                  <Dropdown
                    label="Sucursal (opcional)"
                    appearance="dark"
                    placeholder="Todas las sucursales"
                    value={branchId}
                    onChange={(value) => setBranchId(String(value))}
                    options={branchOptions}
                    labelClassName={christmasBonusLabelClassName}
                    valueClassName={christmasBonusLabelClassName}
                    className={christmasBonusDropdownClassName}
                  />
                </>
              )}
              <DatePicker
                label="Fecha de pago"
                labelAbove
                fieldWidth="large"
                disableFuture
                minDate={minDate ? dayjs(minDate) : undefined}
                className={christmasBonusInputClassName}
                labelClassName={christmasBonusLabelClassName}
                value={paidAt ? dayjs(paidAt) : null}
                onChange={(value) => setPaidAt(toDateOnly(value))}
                error={paidAtError}
                slotProps={{
                  popper: {
                    disablePortal: false,
                    sx: { zIndex: 2000 },
                  },
                }}
              />
            </section>
          </>
        ) : (
          <>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <SummaryItem
                label="Liquidaciones pagadas"
                value={String(result.paid_count)}
                highlight
              />
              <SummaryItem
                label="Omitidas: ya pagadas"
                value={String(result.skipped_already_paid_count)}
              />
              <SummaryItem
                label="Omitidas: no encontradas o inválidas"
                value={String(result.skipped_not_found_or_invalid_count)}
              />
            </dl>

            <SettlementTotals
              totalGrossEntitlement={result.total_gross_entitlement}
              totalAdvancesPaid={result.total_advances_paid}
              totalChildSupportWithholding={result.total_child_support_withholding}
              totalAmountToPay={result.total_amount_to_pay}
              totalExcessAdvancesToRecover={result.total_excess_advances_to_recover}
            />

            <SkippedGroups groups={skippedGroups} />
          </>
        )}

        <ModalFooter>
          {!result ? (
            <>
              <Button
                type="button"
                size="giant"
                label="Cancelar"
                className={`${christmasBonusSecondaryButtonClassName} w-auto!`}
                icon={<XIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={PaySettlementBatch.isPending}
                onClick={onClose}
              />
              <Button
                type="button"
                size="giant"
                label="Pagar"
                className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
                icon={<CheckIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={
                  Boolean(paidAtError) ||
                  (!isSelectionMode && !endYear) ||
                  PaySettlementBatch.isPending
                }
                isLoading={PaySettlementBatch.isPending}
                onClick={handlePay}
              />
            </>
          ) : (
            <Button
              type="button"
              size="giant"
              label="Cerrar"
              className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
              icon={<CheckIcon size={20} />}
              isHiddenLabelOnMobile
              onClick={onClose}
            />
          )}
        </ModalFooter>
      </div>
    </Modal>
  );
};
