import {
  Alert,
  Badges,
  Button,
  Checkbox,
  DataTable,
  Modal,
  Pagination,
} from "@alpac/design-system";
import {
  BanknoteIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  RefreshCwIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import {
  DepreciationPaymentStatusEnum,
  DepreciationPeriodStatusEnum,
} from "@app/modules/payroll/domain/enums/depreciation-enums/depreciation.enum";
import type { DepreciationPaymentsBatchActionResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payments-batch-action.response";
import { useDepreciation } from "@app/modules/payroll/ui/hooks/depreciation/useDepreciation";
import { paymentsTableColumns } from "@app/modules/payroll/ui/pages/depreciation-management/components/period-details-modal/payments-table.columns";
import type {
  PaymentBatchAction,
  PeriodDetailsModalProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/period-details-modal/period-details-modal.types";
import { usePaymentSelection } from "@app/modules/payroll/ui/pages/depreciation-management/hooks/use-payment-selection";
import {
  DEPRECIATION_PAYMENTS_PAGE_SIZE,
  PERIOD_STATUS_BADGE_CLASS,
  PERIOD_STATUS_LABEL,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import {
  formatNio,
  formatPeriodLabel,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import {
  cancelConfirmExitClass,
  disciplinaryApproveButtonClassName,
  disciplinarySecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

const sectionTitleClassName =
  "m-0 pb-2 text-xs font-bold tracking-wider text-slate-500 dark:text-slate-200 border-b border-slate-200 dark:border-neutral-600";

const describeBatchResult = (
  action: PaymentBatchAction,
  result: DepreciationPaymentsBatchActionResponse,
): string => {
  const verb = action === "approve" ? "aprobado(s)" : "pagado(s)";
  const alreadyDone =
    result.already_in_target_state_count > 0
      ? ` ${result.already_in_target_state_count} ya estaban en ese estado.`
      : "";

  return `${result.processed_count} pago(s) ${verb} por ${formatNio(result.total_processed_net_amount)}.${alreadyDone}`;
};

export const PeriodDetailsModal = ({
  isOpen,
  onClose,
  period,
}: PeriodDetailsModalProps) => {
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();

  const [pageNumber, setPageNumber] = useState(1);
  const [pendingAction, setPendingAction] = useState<PaymentBatchAction | null>(null);

  const periodId = period?.depreciation_period_id;

  const { GetPreliminaryReport, GeneratePayments, ApprovePayments, ConfirmPayments } =
    useDepreciation({
      preliminaryReportPayload:
        isOpen && periodId
          ? {
              company_id: companyId,
              module_code: moduleCode,
              period_id: periodId,
              page_number: pageNumber,
              page_size: DEPRECIATION_PAYMENTS_PAGE_SIZE,
            }
          : undefined,
    });

  const report = GetPreliminaryReport.data;
  const payments = useMemo(() => report?.items ?? [], [report?.items]);

  const isPeriodOpen = period?.status === DepreciationPeriodStatusEnum.OPEN;

  const selection = usePaymentSelection(
    payments,
    period
      ? isPeriodOpen
        ? DepreciationPaymentStatusEnum.PENDING
        : DepreciationPaymentStatusEnum.APPROVED
      : null,
  );

  const reportErrorDescription = GetPreliminaryReport.error
    ? getMappedError(GetPreliminaryReport.error).description
    : null;

  const selectedCount = selection.selectedIds.length;
  const hasStaleCalculations =
    (report?.missing_calculations_count ?? 0) > 0 ||
    (report?.outdated_calculations_count ?? 0) > 0;

  const isBusy =
    GeneratePayments.isPending || ApprovePayments.isPending || ConfirmPayments.isPending;

  const columns = paymentsTableColumns({
    isSelectable: selection.isSelectable,
    isSelected: selection.isSelected,
    onToggle: selection.toggle,
  });

  const handleClose = useCallback(() => {
    selection.clear();
    setPageNumber(1);
    setPendingAction(null);
    onClose();
  }, [selection, onClose]);

  const handleGenerate = async () => {
    if (!periodId) return;

    try {
      const result = await GeneratePayments.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        period_id: periodId,
      });
      selection.clear();
      handleRequestSuccess(
        `Pagos generados: ${result.created_count} nuevos, ${result.updated_count} actualizados, ` +
          `${result.unchanged_count} sin cambios y ${result.cancelled_count} cancelados.`,
      );
    } catch (error) {
      handleRequestError(getMappedError(error as ApiErrorResponse).description);
    }
  };

  const handleConfirmBatchAction = async () => {
    if (!periodId || !pendingAction) return;

    const mutation = pendingAction === "approve" ? ApprovePayments : ConfirmPayments;

    try {
      const result = await mutation.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        period_id: periodId,
        ...(selectedCount > 0 && { payment_ids: selection.selectedIds }),
      });
      selection.clear();
      handleRequestSuccess(describeBatchResult(pendingAction, result));
    } catch (error) {
      handleRequestError(getMappedError(error as ApiErrorResponse).description);
    } finally {
      setPendingAction(null);
    }
  };

  const scopeLabel =
    selectedCount > 0 ? `${selectedCount} pago(s) seleccionado(s)` : "todos los pagos del período";

  const batchActionCopy: Record<PaymentBatchAction, { title: string; description: string; button: string }> = {
    approve: {
      title: "¿Aprobar los pagos de depreciación?",
      description: `Se aprobarán ${scopeLabel} que estén pendientes.`,
      button: "Aprobar",
    },
    confirm: {
      title: "¿Confirmar el pago de depreciación?",
      description: `Se confirmará el pago de ${scopeLabel} que estén aprobados.`,
      button: "Confirmar pago",
    },
  };

  const actionableCount =
    (isPeriodOpen
      ? period?.pending_payments_count
      : period?.approved_payments_count) ?? 0;
  const hasActionablePayments = actionableCount > 0;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        variant="default"
        size="7xl"
        title={
          period
            ? `Detalle del período ${formatPeriodLabel(period.year, period.month)}`
            : "Detalle del período"
        }
        panelClassName={[
          "flex h-[min(94dvh,52rem)] flex-col overflow-hidden",
          "!mx-2 !my-2 sm:!mx-4 sm:!my-6",
          "rounded-xl sm:!rounded-2xl !p-4 sm:!p-6",
        ].join(" ")}
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        {(GetPreliminaryReport.isLoading || GetPreliminaryReport.isFetching) && (
          <Loader title="Cargando detalle del período..." />
        )}

        {!period ? (
          <p className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Selecciona un período para ver el detalle.
          </p>
        ) : (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="scrollbar-dashboard min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
              <div className="flex flex-col gap-5 pb-2">
                {AlertComponent}

                {reportErrorDescription && (
                  <Alert
                    type="error"
                    title="No se pudo cargar el detalle del período"
                    message={reportErrorDescription}
                  />
                )}

                <section className="flex flex-col gap-3">
                  <h4 className={sectionTitleClassName}>Información del período</h4>
                  <div className="grid grid-cols-1 gap-4 p-1 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailField
                      label="Sucursal"
                      value={period.branch_name?.trim() || "—"}
                      icon={<BuildingIcon size={18} />}
                    />
                    <DetailField
                      label="Rango"
                      value={`${formatDateToSpanishWords(period.start_date)} - ${formatDateToSpanishWords(period.end_date)}`}
                      icon={<CalendarIcon size={18} />}
                    />
                    <DetailField
                      label="Estado"
                      value={
                        <Badges
                          label={PERIOD_STATUS_LABEL[period.status] ?? period.status}
                          color="transparent"
                          className={PERIOD_STATUS_BADGE_CLASS[period.status]}
                        />
                      }
                    />
                    <DetailField
                      label="Colaboradores"
                      value={String(report?.total_collaborators ?? "—")}
                      icon={<UsersIcon size={18} />}
                    />
                    {period.closed_by_name && (
                      <DetailField
                        label="Cerrado por"
                        value={period.closed_by_name}
                        icon={<UserIcon size={18} />}
                      />
                    )}
                  </div>
                </section>

                {isPeriodOpen && hasStaleCalculations && (
                  <Alert
                    type="warning"
                    title="Pagos por generar"
                    message={`Hay ${report?.missing_calculations_count ?? 0} colaborador(es) sin cálculo y ${report?.outdated_calculations_count ?? 0} desactualizado(s). Genere los pagos antes de aprobar o cerrar el período.`}
                  />
                )}

                <section className="flex flex-col gap-3">
                  <h4 className={sectionTitleClassName}>Resumen de pagos</h4>
                  <div className="grid grid-cols-1 gap-4 p-1 sm:grid-cols-2 lg:grid-cols-4">
                    <DetailField
                      label="Monto mensual asignado"
                      value={report ? formatNio(report.total_monthly_assigned) : "—"}
                      icon={<BanknoteIcon size={18} />}
                    />
                    <DetailField
                      label="Total bruto"
                      value={report ? formatNio(report.total_gross_amount) : "—"}
                    />
                    <DetailField
                      label={`Deducciones (${report?.total_deducted_days ?? 0} días)`}
                      value={report ? formatNio(report.total_deduction_amount) : "—"}
                    />
                    <DetailField
                      label="Total neto"
                      value={report ? formatNio(report.total_net_amount) : "—"}
                    />
                    <DetailField label="Pendientes" value={String(period.pending_payments_count)} />
                    <DetailField label="Aprobados" value={String(period.approved_payments_count)} />
                    <DetailField label="Pagados" value={String(period.paid_payments_count)} />
                  </div>
                </section>

                <section className="flex flex-col gap-3">
                  <DataTable
                    title="Pagos del período"
                    data={payments}
                    columns={columns}
                    toolbarEnd={
                      <div className="flex flex-wrap items-center gap-3">
                        <small
                          className={`text-slate-500 dark:text-slate-300 ${selectedCount > 0 ? "" : "invisible"}`}
                        >
                          {selectedCount} seleccionado(s)
                        </small>
                        <Checkbox
                          label={`Seleccionar página (${selection.pageSelectableIds.length})`}
                          labelClassName="dark:text-white!"
                          checked={selection.allPageSelected}
                          disabled={selection.pageSelectableIds.length === 0 || isBusy}
                          onChange={selection.togglePage}
                        />
                      </div>
                    }
                    pagination={
                      <Pagination
                        currentPage={report?.page_number ?? pageNumber}
                        pageSize={report?.page_size ?? DEPRECIATION_PAYMENTS_PAGE_SIZE}
                        totalRecords={report?.total ?? 0}
                        onPageChange={setPageNumber}
                        disabled={GetPreliminaryReport.isFetching}
                      />
                    }
                  />
                </section>
              </div>
            </div>

            <div className="-mx-4 -mb-4 mt-0 shrink-0 border-t border-t-slate-300 bg-white px-4 py-4 dark:border-t-neutral-600 dark:bg-[#272b34] sm:-mx-6 sm:-mb-6 sm:px-6 rounded-b-xl">
              <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:justify-end sm:gap-3">
                {isPeriodOpen ? (
                  <>
                    <Button
                      type="button"
                      label="Generar pagos"
                      icon={<RefreshCwIcon size={20} />}
                      isLoading={GeneratePayments.isPending}
                      disabled={isBusy}
                      className={`${disciplinarySecondaryButtonClassName} min-w-0 sm:w-auto`}
                      onClick={handleGenerate}
                    />
                    <Button
                      type="button"
                      label={selectedCount > 0 ? `Aprobar seleccionados (${selectedCount})` : "Aprobar todos"}
                      icon={<CheckIcon size={20} />}
                      disabled={isBusy || hasStaleCalculations || !hasActionablePayments}
                      className={`${disciplinaryApproveButtonClassName} w-full min-w-0 sm:w-auto`}
                      onClick={() => setPendingAction("approve")}
                    />
                  </>
                ) : (
                  <Button
                    type="button"
                    label={selectedCount > 0 ? `Confirmar pago (${selectedCount})` : "Confirmar pago de todos"}
                    icon={<BanknoteIcon size={20} />}
                    disabled={isBusy || !hasActionablePayments}
                    className={`${disciplinaryApproveButtonClassName} w-full min-w-0 sm:w-auto`}
                    onClick={() => setPendingAction("confirm")}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={pendingAction !== null}
        type="APPROVE"
        variant="warning"
        title={pendingAction ? batchActionCopy[pendingAction].title : ""}
        buttonActionLabel={pendingAction ? batchActionCopy[pendingAction].button : ""}
        buttonActionClass={disciplinaryApproveButtonClassName}
        buttonCancelClass={cancelConfirmExitClass}
        isLoading={isBusy}
        disabled={isBusy}
        onClose={() => setPendingAction(null)}
        handleFinalAction={() => {
          void handleConfirmBatchAction();
        }}
      >
        {pendingAction && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {batchActionCopy[pendingAction].description}
          </p>
        )}
      </ConfirmModal>
    </>
  );
};
