import { Button, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PayAdvanceRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-advance.request";
import { useChristmasBonusAdvance } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusAdvance";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import type { PayAdvanceModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/pay-advance-modal/pay-advance-modal.types";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusPrimaryButtonClassName,
  christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { getTodayDateOnly } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import { CheckIcon, XIcon } from "lucide-react";

export const PayAdvanceModal = ({
  advance,
  onClose,
  onRequestSuccess,
  onRequestError,
}: PayAdvanceModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { PayAdvance } = useChristmasBonusAdvance();

  const today = getTodayDateOnly();

  const handlePay = async () => {
    const payload: PayAdvanceRequest = {
      company_id: companyId,
      module_code: moduleCode,
      advance_id: advance.id,
      paid_at: getTodayDateOnly(),
    };

    try {
      await PayAdvance.mutateAsync(payload);
      onRequestSuccess?.("Adelanto de aguinaldo pagado exitosamente");
      onClose();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      onRequestError?.(
        mapped.description || "No se pudo pagar el adelanto. Intente de nuevo.",
      );
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="form"
      title="Pagar adelanto de aguinaldo"
      size="3xl"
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
            value={advance.collaborator_fullname?.trim() || "—"}
          />
          <SummaryItem
            label="Identificación"
            value={advance.identification_number?.trim() || "—"}
          />
          <SummaryItem
            label="Monto"
            value={formatCurrency(advance.amount, advance.currency)}
            highlight
          />
        </dl>

        <section className="grid grid-cols-1 gap-6 pb-6 sm:grid-cols-3">
          <SummaryItem label="Fecha de pago" value={formatDate(today) || "—"} />
        </section>

        <ModalFooter>
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            className={`${christmasBonusSecondaryButtonClassName} w-auto!`}
            icon={<XIcon size={20} />}
            isHiddenLabelOnMobile
            disabled={PayAdvance.isPending}
            onClick={onClose}
          />
          <Button
            type="button"
            size="giant"
            label="Pagar"
            className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
            icon={<CheckIcon size={20} />}
            isHiddenLabelOnMobile
            disabled={PayAdvance.isPending}
            isLoading={PayAdvance.isPending}
            onClick={handlePay}
          />
        </ModalFooter>
      </div>
    </Modal>
  );
};
