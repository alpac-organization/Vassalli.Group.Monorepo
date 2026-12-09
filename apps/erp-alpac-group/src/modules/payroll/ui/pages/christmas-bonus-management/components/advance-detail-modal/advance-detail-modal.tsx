import { Badges, Button, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetAdvanceDetailsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/advance-action.request";
import { ChristmasBonusAdvanceStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { useChristmasBonusAdvance } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusAdvance";
import type { AdvanceDetailModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advance-detail-modal/advance-detail-modal.types";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusPrimaryButtonClassName,
  getChristmasBonusAdvanceStatusBadgeClass,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import { CheckIcon } from "lucide-react";
import { useEffect, useMemo, type ReactNode } from "react";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3">
    <h4 className="text-[16px]! font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-300">
      {title}
    </h4>
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </dl>
  </section>
);

// Se monta solo mientras hay un adelanto elegido (el padre usa `key`).
export const AdvanceDetailModal = ({
  advanceId,
  onClose,
  onRequestError,
}: AdvanceDetailModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();

  const advanceDetailFilters = useMemo<GetAdvanceDetailsRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      advance_id: advanceId,
    }),
    [companyId, moduleCode, advanceId],
  );

  const { GetAdvanceDetails } = useChristmasBonusAdvance({ advanceDetailFilters });
  const detail = GetAdvanceDetails.data;

  useEffect(() => {
    if (!GetAdvanceDetails.error) return;

    const mapped = getMappedError(
      GetAdvanceDetails.error as unknown as ApiErrorResponse,
    );
    onRequestError?.(
      mapped.description || "No se pudo cargar el detalle del adelanto.",
    );
  }, [GetAdvanceDetails.error, getMappedError, onRequestError]);

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="form"
      title="Detalle del adelanto de aguinaldo"
      size="3xl"
      panelClassName={[
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-6">
        {GetAdvanceDetails.isLoading && (
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Cargando detalle...
          </p>
        )}

        {detail && (
          <>
            <Section title="Colaborador">
              <SummaryItem
                label="Nombre"
                value={detail.collaborator_fullname?.trim() || "—"}
              />
              <SummaryItem
                label="Identificación"
                value={detail.identification_number?.trim() || "—"}
              />
              <SummaryItem
                label="Sucursal"
                value={detail.branch_name?.trim() || "—"}
              />
            </Section>

            <Section title="Adelanto">
              <SummaryItem label="Ciclo" value={String(detail.period_end_year)} />
              <SummaryItem
                label="Monto"
                value={formatCurrency(detail.amount, detail.currency)}
                highlight
              />
              <div className="min-w-0">
                <dt className="wrap-break-word text-[11px] font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-400">
                  Estado
                </dt>
                <dd className="mt-1">
                  <Badges
                    label={
                      ChristmasBonusAdvanceStatusEnum[detail.status]?.label ??
                      String(detail.status)
                    }
                    color="transparent"
                    className={getChristmasBonusAdvanceStatusBadgeClass(detail.status)}
                  />
                </dd>
              </div>
            </Section>

            <Section title="Seguimiento">
              <SummaryItem
                label="Fecha de solicitud"
                value={formatDate(detail.requested_at) || "—"}
              />
              <SummaryItem
                label="Fecha de aprobación"
                value={formatDate(detail.approved_at ?? "") || "—"}
              />
              <SummaryItem
                label="Fecha de pago"
                value={formatDate(detail.paid_at ?? "") || "—"}
              />
              {detail.cancelled_at && (
                <SummaryItem
                  label="Fecha de cancelación"
                  value={formatDate(detail.cancelled_at) || "—"}
                />
              )}
              {detail.cancellation_reason && (
                <SummaryItem
                  label="Motivo de cancelación"
                  value={detail.cancellation_reason}
                />
              )}
            </Section>
          </>
        )}

        <ModalFooter>
          <Button
            type="button"
            size="giant"
            label="Cerrar"
            className={`${christmasBonusPrimaryButtonClassName} w-auto!`}
            icon={<CheckIcon size={20} />}
            isHiddenLabelOnMobile
            onClick={onClose}
          />
        </ModalFooter>
      </div>
    </Modal>
  );
};
