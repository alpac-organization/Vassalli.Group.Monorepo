import { Badges, Button, Modal } from "@alpac/design-system";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetSettlementDetailsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlement-details.request";
import { ChristmasBonusSalaryTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-salary-type.enum";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import { useChristmasBonusSettlement } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import { ModalFooter } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/modal-footer/modal-footer";
import type { SettlementDetailModalProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlement-detail-modal/settlement-detail-modal.types";
import { SummaryItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/summary-item/summary-item";
import {
  christmasBonusPrimaryButtonClassName,
  getChristmasBonusSettlementStatusBadgeClass,
  getChristmasBonusSettlementTypeBadgeClass,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus.variants";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import { CheckIcon } from "lucide-react";
import { useEffect, useMemo } from "react";

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="flex flex-col gap-3">
    <h3 className="text-[16px]! font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-300">
      {title}
    </h3>
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </dl>
  </section>
);

export const SettlementDetailModal = ({
  settlementId,
  onClose,
  onRequestError,
}: SettlementDetailModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();

  const settlementDetailFilters = useMemo<GetSettlementDetailsRequest>(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      settlement_id: settlementId,
    }),
    [companyId, moduleCode, settlementId],
  );

  const { GetSettlementDetails } = useChristmasBonusSettlement({
    settlementDetailFilters,
  });
  const detail = GetSettlementDetails.data;

  useEffect(() => {
    if (!GetSettlementDetails.error) return;

    const mapped = getMappedError(
      GetSettlementDetails.error as unknown as ApiErrorResponse,
    );
    onRequestError?.(
      mapped.description || "No se pudo cargar el detalle de la liquidación.",
    );
  }, [GetSettlementDetails.error, getMappedError, onRequestError]);

  return (
    <Modal
      isOpen
      onClose={onClose}
      variant="form"
      title="Detalle de la liquidación de aguinaldo"
      size="3xl"
      panelClassName={[
        "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
        "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        "max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]",
      ].join(" ")}
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-6">
        {GetSettlementDetails.isLoading && (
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

            <Section title="Liquidación">
              <SummaryItem label="Ciclo" value={String(detail.period_end_year)} />
              <div className="min-w-0">
                <dt className="wrap-break-word text-[11px] font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-400">
                  Tipo
                </dt>
                <dd className="mt-1">
                  <Badges
                    label={
                      ChristmasBonusSettlementTypeEnum[detail.type]?.label ??
                      String(detail.type)
                    }
                    color="transparent"
                    className={getChristmasBonusSettlementTypeBadgeClass(detail.type)}
                  />
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="wrap-break-word text-[11px] font-semibold uppercase tracking-[0.06em] text-black dark:text-slate-400">
                  Estado
                </dt>
                <dd className="mt-1">
                  <Badges
                    label={
                      ChristmasBonusSettlementStatusEnum[detail.status]?.label ??
                      String(detail.status)
                    }
                    color="transparent"
                    className={getChristmasBonusSettlementStatusBadgeClass(detail.status)}
                  />
                </dd>
              </div>
              <SummaryItem
                label="Fecha de corte"
                value={formatDate(detail.cutoff_date) || "—"}
              />
              <SummaryItem
                label="Tipo de salario"
                value={
                  ChristmasBonusSalaryTypeEnum[detail.salary_type_snapshot]?.label ??
                  String(detail.salary_type_snapshot)
                }
              />
              <SummaryItem
                label="Salario de referencia"
                value={formatCurrency(detail.reference_salary)}
              />
              <SummaryItem
                label="Días elegibles"
                value={String(detail.eligible_days)}
              />
              <SummaryItem
                label="Días de aguinaldo"
                value={String(detail.christmas_bonus_days)}
              />
            </Section>

            <Section title="Montos">
              <SummaryItem
                label="Aguinaldo bruto"
                value={formatCurrency(detail.gross_entitlement)}
              />
              <SummaryItem
                label="Adelantos"
                value={formatCurrency(detail.advances_paid)}
              />
              <SummaryItem
                label="Pensión alimenticia"
                value={formatCurrency(detail.child_support_withholding)}
              />
              <SummaryItem
                label="A pagar"
                value={formatCurrency(detail.amount_to_pay)}
                highlight
              />
            </Section>

            <Section title="Pago">
              <SummaryItem
                label="Fecha de pago"
                value={formatDate(detail.paid_at ?? "") || "—"}
              />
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
