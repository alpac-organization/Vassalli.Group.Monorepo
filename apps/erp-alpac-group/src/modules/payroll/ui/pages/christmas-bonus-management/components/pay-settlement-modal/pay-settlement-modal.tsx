import { Button, DatePicker, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PaySettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement.request";
import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import { toDateOnly } from "@app/modules/payroll/ui/pages/collaborator-profile/utils/date-input";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import type { PaySettlementModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-settlement-modal/pay-settlement-modal.types";
import { SettlementTotals } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlement-totals/settlement-totals";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusInputClassName,
  christmasBonusLabelClassName,
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { getTodayDateOnly } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import dayjs from "dayjs";
import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";

export const PaySettlementModal = ({
  settlement,
  onClose,
  onRequestError,
}: PaySettlementModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { PaySettlement } = useChristmasBonusSettlement();

  const [paidAt, setPaidAt] = useState(getTodayDateOnly());
  const [paidSettlement, setPaidSettlement] =
    useState<ChristmasBonusSettlementDto | null>(null);

  const today = getTodayDateOnly();
  const isPaidAtValid =
    Boolean(paidAt) && paidAt >= settlement.cutoff_date && paidAt <= today;

  const paidAtError = !paidAt
    ? "La fecha de pago es requerida"
    : paidAt < settlement.cutoff_date
      ? `La fecha no puede ser anterior al corte (${formatDate(settlement.cutoff_date)})`
      : paidAt > today
        ? "La fecha de pago no puede ser futura"
        : undefined;

  const handlePay = async () => {
    if (!isPaidAtValid) return;

    const payload: PaySettlementRequest = {
      company_id: companyId,
      module_code: moduleCode,
      settlement_id: settlement.id,
      paid_at: paidAt,
    };

    try {
      const response = await PaySettlement.mutateAsync(payload);
      setPaidSettlement(response);
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description || "No se pudo pagar la liquidación. Intente de nuevo.",
      );
    }
  };

  const shown = paidSettlement ?? settlement;

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="form"
      title={paidSettlement ? "Liquidación pagada" : "Pagar liquidación de aguinaldo"}
      size="4xl"
      panelClassName={[
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryItem
            label="Colaborador"
            value={shown.collaborator_fullname?.trim() || "—"}
          />
          <SummaryItem
            label="Identificación"
            value={shown.identification_number?.trim() || "—"}
          />
          <SummaryItem label="Ciclo" value={String(shown.period_end_year)} />
          <SummaryItem
            label="Fecha de corte"
            value={formatDate(shown.cutoff_date) || "—"}
          />
          {paidSettlement && (
            <SummaryItem
              label="Fecha de pago"
              value={formatDate(paidSettlement.paid_at ?? "") || "—"}
            />
          )}
        </dl>

        <SettlementTotals
          totalGrossEntitlement={shown.gross_entitlement}
          totalAdvancesPaid={shown.advances_paid}
          totalChildSupportWithholding={shown.child_support_withholding}
          totalAmountToPay={shown.amount_to_pay}
          totalExcessAdvancesToRecover={shown.excess_advances_to_recover}
        />

        {!paidSettlement && (
          <section className="grid grid-cols-1 gap-6 pb-6 sm:grid-cols-3">
            <DatePicker
              label="Fecha de pago"
              labelAbove
              fieldWidth="large"
              disableFuture
              minDate={dayjs(settlement.cutoff_date)}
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
            <p className="self-end pb-2 text-sm text-slate-700 sm:col-span-2 dark:text-slate-300">
              Al confirmar se registra el pago de{" "}
              <strong>{formatCurrency(settlement.amount_to_pay)}</strong>. Esta
              acción no se puede deshacer.
            </p>
          </section>
        )}

        <ModalFooter>
          {!paidSettlement ? (
            <>
              <Button
                type="button"
                size="giant"
                label="Cancelar"
                className={`${christmasBonusSecondaryButtonClassName} w-auto!`}
                icon={<XIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={PaySettlement.isPending}
                onClick={onClose}
              />
              <Button
                type="button"
                size="giant"
                label="Pagar"
                className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
                icon={<CheckIcon size={20} />}
                isHiddenLabelOnMobile
                disabled={!isPaidAtValid || PaySettlement.isPending}
                isLoading={PaySettlement.isPending}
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
