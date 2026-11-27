import { useCallback, useMemo, useState } from "react";

import type { OutflowStatus } from "@app/core/enums/outflow-status.enum";
import { OutflowStatus as OutflowStatusValues } from "@app/core/enums/outflow-status.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import { Badges, Button, DataTable, Modal, Pagination, SectionHeader } from "@alpac/design-system";
import { FileText } from "lucide-react";
import { pdf } from "@react-pdf/renderer";

import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useSupplyRequests } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useSupplyRequests";
import { useRegisterSupplyRequestManual } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useRegisterSupplyRequestManual";
import { SupplyRequestForm } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/supply-request-modal/supply-request-form";
import { InventoryStocksTable } from "../combustibles/inventory-stocks-table/inventory-stocks-table";
import { useSupplyRequestDetail } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useSupplyRequestDetail";
import { useSupplyRequestDecision } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useSupplyRequestDecision";
import { useReasonsInventoryRemoval } from "@app/modules/Inventory/ui/hooks/useReasonsInventoryRemoval";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import type { useReasonsInventoryRemovalProps } from "@app/modules/Inventory/application/interfaces/hooks/useReasonsInventoryRemovalProps";

import { OperationalRequestsSectionFilters } from "./operational-requests-section-filters";
import { DEFAULT_OPERATIONAL_FILTERS } from "./operational-requests.types";
import { GetOperationalSupplyRequestColumnsToTable } from "./operational-requests.variants";

import type { OperationalRequestsFilters } from "./operational-requests.types";
import type { SupplyRequestDetailDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/supply-requests/supply-requests.response";

import { ModalInfoField } from "@app/shared/components/modal-info-field/modal-info-field";
import { ApproveRequestModal } from "../approve-request-modal/approve-request-modal";
import { DeclineRequestModal } from "../decline-request-modal/decline-request-modal";
import { SupplyRequestPDF } from "./reports/supply-request-pdf/supply-request-pdf";
import { REQUEST_STATUS_TABS, getStatusBadgeClassName, getReasonBadgeClassName } from "../../utils/request-status";
import { StatusTabsOverlay } from "@app/shared/components/status-tabs-overlay/status-tabs-overlay";

export const OperationalRequests = function () {
  const { companyId, moduleCode } = useUserStore();

  const [filters, setFilters] = useState<OperationalRequestsFilters>(DEFAULT_OPERATIONAL_FILTERS);
  const [selectedSupplyRequestId, setSelectedSupplyRequestId] = useState<string | null>(null);
  const [isReabastecimientoOpen, setIsReabastecimientoOpen] = useState(false);
  const [isGeneratingSupplyPdf, setIsGeneratingSupplyPdf] = useState(false);

  const { RegisterSupplyRequestManual } = useRegisterSupplyRequestManual();

  const payloadGetSupplyRequestsRequest = useMemo(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      ...filters,
      page_number: filters.page_number ?? 1,
      page_size: filters.page_size ?? 10,
    }),
    [companyId, moduleCode, filters],
  );

  const { GetSupplyRequestsQuery } = useSupplyRequests({
    payloadGetSupplyRequestsRequest,
  });

  const { data: supplyRequestsData, isPending, isFetching } = GetSupplyRequestsQuery;

  const { GetBranchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );

  const branchOptions = useMemo(
    () =>
      (GetBranchesQuery.data ?? []).map((branch) => ({
        value: branch.branch_id,
        label: branch.branch_name,
      })),
    [GetBranchesQuery.data],
  );

  const { AlertComponent, handleRequestSuccess, handleRequestError } =
    useAlertState();
  const { ApproveSupplyRequest, DeclineSupplyRequest } = useSupplyRequestDecision({
    listKey: "supply-requests",
    detailKey: "supply-request-detail",
  });

  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);
  const [approveObservations, setApproveObservations] = useState("");
  const [declineObservations, setDeclineObservations] = useState("");
  const [selectedReasonId, setSelectedReasonId] = useState("");
  const [approveError, setApproveError] = useState("");
  const [declineError, setDeclineError] = useState("");

  const getErrorMessage = (error: any) =>
    error?.response?.data?.error?.description ||
    error?.response?.data?.message ||
    error?.message ||
    "Error desconocido";

  const reasonsQueryPayload =
    isApproveModalOpen && companyId && moduleCode
      ? {
          payloadGetReasonsInventoryRemovalRequest: {
            company_id: companyId,
            module_code: moduleCode,
            page_number: 1,
            page_size: 100,
          },
        }
      : {};

  const { GetReasonsInventoryRemovalQuery } = useReasonsInventoryRemoval(
    reasonsQueryPayload as useReasonsInventoryRemovalProps,
  );

  const reasonOptions = (GetReasonsInventoryRemovalQuery.data?.data ?? []).map((reason) => ({
    value: reason.reasons_inventory_removal_id,
    label: reason.description ?? reason.code ?? "Motivo",
  }));

  const handleApprove = async () => {
    if (!selectedSupplyRequestId || !selectedReasonId) {
      setApproveError("Selecciona un motivo de salida de inventario.");
      return;
    }
    setApproveError("");
    try {
      await ApproveSupplyRequest.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        supply_request_id: selectedSupplyRequestId,
        code: detailData?.supply_request_code ?? "",
        reason_inventory_removal_id: selectedReasonId,
        observations: approveObservations || undefined,
      });
      handleRequestSuccess("Solicitud aprobada correctamente.");
      setIsApproveModalOpen(false);
      setApproveObservations("");
      setSelectedReasonId("");
      handleCloseDetail();
    } catch (error) {
      const message = getErrorMessage(error);
      setApproveError(message);
      handleRequestError(error, "Error");
      console.error("Approve supply request error", error);
    }
  };

  const handleDecline = async () => {
    if (!selectedSupplyRequestId) return;
    setDeclineError("");
    try {
      await DeclineSupplyRequest.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        supply_request_id: selectedSupplyRequestId,
        code: detailData?.supply_request_code ?? "",
        observations: declineObservations || undefined,
      });
      handleRequestSuccess("Solicitud anulada correctamente.");
      setIsDeclineModalOpen(false);
      setDeclineObservations("");
      handleCloseDetail();
    } catch (error) {
      const message = getErrorMessage(error);
      setDeclineError(message);
      handleRequestError(error, "Error");
      console.error("Decline supply request error", error);
    }
  };

  const handleViewDetail = useCallback((item: { supply_request_id: string }) => {
    setSelectedSupplyRequestId(item.supply_request_id);
  }, []);

  const columns = useMemo(
    () => GetOperationalSupplyRequestColumnsToTable(handleViewDetail),
    [handleViewDetail],
  );

  const memoizedRows = useMemo(
    () => supplyRequestsData?.data ?? [],
    [supplyRequestsData?.data],
  );

  const { GetSupplyRequestDetailQuery } = useSupplyRequestDetail({
    payloadGetSupplyRequestDetailRequest: selectedSupplyRequestId
      ? {
          company_id: companyId,
          module_code: moduleCode,
          supply_request_id: selectedSupplyRequestId,
        }
      : undefined,
  });

  const detailData: SupplyRequestDetailDto | undefined = GetSupplyRequestDetailQuery.data;
  const isDetailLoading =
    GetSupplyRequestDetailQuery.isPending || GetSupplyRequestDetailQuery.isFetching;

  const handleApplyFilters = (newFilters: OperationalRequestsFilters) => {
    setFilters({
      ...newFilters,
      page_number: 1,
    });
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_OPERATIONAL_FILTERS);
  };

  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      page_number: page,
    }));
  }, []);

  const selectedStatusTab = filters.status ?? "";

  const handleStatusTabChange = useCallback((status: string) => {
    setFilters((prev) => ({
      ...prev,
      status: status ? (status as OutflowStatus) : undefined,
      page_number: 1,
    }));
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedSupplyRequestId(null);
  }, []);

  const handleGenerateSupplyPdf = useCallback(async () => {
    if (!detailData) return;
    try {
      setIsGeneratingSupplyPdf(true);
      const blob = await pdf(<SupplyRequestPDF data={detailData} />).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      handleRequestError(error, "Error");
    } finally {
      setIsGeneratingSupplyPdf(false);
    }
  }, [detailData, handleRequestError]);

  const handleSubmitSupplyRequest = async (payload: {
    items: { product_stock_id: string; amount: number }[];
    justification: string;
    warehouse_id?: string;
    reason_use?: ReasonUse;
    equipment_id?: string;
    customer_id?: string;
    duca_or_transport_order?: string;
  }) => {
    if (!companyId || !moduleCode) return false;
    if (!payload.warehouse_id) return false;
    try {
      const code = await RegisterSupplyRequestManual.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        justification: payload.justification,
        warehouse_id: payload.warehouse_id,
        items: payload.items,
        reason_use: payload.reason_use ?? "Operation",
        equipment_id: payload.equipment_id,
        customer_id: payload.customer_id,
        duca_or_transport_order: payload.duca_or_transport_order,
      });
      handleRequestSuccess(
        `Solicitud de insumos registrada exitosamente.\nCódigo: ${code}`,
        "Éxito",
        false,
      );
      setIsReabastecimientoOpen(false);
      return true;
    } catch (error) {
      handleRequestError(error);
      return false;
    }
  };

  return (
    <div className="flex flex-col gap-5 bg-transparent">
      <div className="flex justify-end">
        <Button
          label="+ Solicitar"
          onClick={() => setIsReabastecimientoOpen(true)}
        />
      </div>

      <SectionHeader
        title="Filtros de búsqueda"
        subtitle="Utiliza los filtros de busqueda para una busqueda mas rapida."
      />

      <OperationalRequestsSectionFilters
        filters={filters}
        branchOptions={branchOptions}
        isBranchesLoading={GetBranchesQuery.isPending || GetBranchesQuery.isFetching}
        onClear={handleClearFilters}
        onApply={handleApplyFilters}
      />

      <div className="relative">
        <DataTable
          isLoading={isPending || isFetching}
          title="Solicitudes de Insumos"
          data={memoizedRows}
          columns={columns}
          pagination={
            <Pagination
              pageSize={supplyRequestsData?.page_size ?? 0}
              totalRecords={supplyRequestsData?.total ?? 0}
              currentPage={supplyRequestsData?.page_number ?? 0}
              onPageChange={handlePageChange}
            />
          }
        />
        <StatusTabsOverlay
          tabs={REQUEST_STATUS_TABS}
          activeTab={selectedStatusTab}
          onChange={handleStatusTabChange}
        />
      </div>

      <Modal
        isOpen={Boolean(selectedSupplyRequestId)}
        onClose={handleCloseDetail}
        title="Detalle de solicitud de inventario"
        description="Consulta la información general, ítems y auditoría de la solicitud."
        variant="default"
        size="2xl"
      >
        {isDetailLoading ? (
          <div className="py-8">
            <Loader title="Cargando detalle de la solicitud..." />
          </div>
        ) : !detailData ? (
          <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No se encontró información de la solicitud.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badges
                  color="info"
                  className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                  label={detailData.supply_request_code ?? "—"}
                />
                <Badges
                  color="info"
                  className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
                  label={
                    detailData.po_code ??
                    detailData.operational_order_information?.po_code ??
                    "—"
                  }
                />
                {detailData.outflow_status === "Approved" ? (
                  <button
                    type="button"
                    onClick={() => void handleGenerateSupplyPdf()}
                    disabled={isGeneratingSupplyPdf}
                    className="inline-flex items-center justify-center rounded-md border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                    title="Generar imprimible PDF"
                  >
                    <FileText size={18} />
                  </button>
                ) : null}
              </div>
              <Badges
                color="info"
                className={getStatusBadgeClassName(detailData.outflow_status)}
                label={
                  OutflowStatusValues[detailData.outflow_status]?.label ??
                  String(detailData.outflow_status)
                }
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-600 pt-4 dark:border-neutral-600">
              <h3 className="text-sm font-semibold text-slate-200">
                Información general
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ModalInfoField
                  label="ALMACÉN"
                  value={detailData.warehouse_information?.code ?? "—"}
                />
                {detailData.equipment_information ? (
                  <ModalInfoField
                    label="Activo Fijo"
                    value={
                      [
                        detailData.equipment_information.code,
                        detailData.equipment_information.brand,
                        detailData.equipment_information.model,
                      ]
                        .filter(Boolean)
                        .join(" - ") || "—"
                    }
                  />
                ) : null}
                {detailData.customer_information ? (
                  <ModalInfoField
                    label="CLIENTE"
                    value={detailData.customer_information.legal_name ?? "—"}
                  />
                ) : null}
                {detailData.duca_or_transport_order ? (
                  <ModalInfoField
                    label="DUCA / ORDEN DE TRANSPORTE"
                    value={detailData.duca_or_transport_order}
                  />
                ) : null}
                <ModalInfoField
                  label="SOLICITANTE"
                  value={detailData.requested_by_user_name ?? "—"}
                />
                <ModalInfoField
                  label="FECHA DE SOLICITUD"
                  value={
                    detailData.created_at
                      ? new Date(detailData.created_at).toLocaleDateString()
                      : "—"
                  }
                />
                <ModalInfoField
                  label="MOTIVO DE USO"
                  value={
                    <Badges
                      color="info"
                      className={getReasonBadgeClassName(detailData.reason_use)}
                      label={
                        ReasonUseValues[detailData.reason_use]?.label ??
                        String(detailData.reason_use)
                      }
                    />
                  }
                />
              </div>

              <div className="mt-4 rounded-md bg-[#303846] p-3">
                <p className="mb-1 text-[10px] font-semibold text-[#91A0B5]">
                  JUSTIFICACIÓN
                </p>
                <p className="text-[13px] text-[#E2E8F0]">
                  {detailData.justification ?? "—"}
                </p>
              </div>

              {detailData.approved_by_user_chief_name ? (
                <div className="mt-3">
                  <ModalInfoField
                    label="APROBADO POR"
                    value={detailData.approved_by_user_chief_name}
                  />
                </div>
              ) : null}

              {detailData.annulled_by_user_chief_name ? (
                <div className="mt-3">
                  <ModalInfoField
                    label="ANULADO POR"
                    value={detailData.annulled_by_user_chief_name}
                  />
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-600 pt-4 dark:border-neutral-600">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">Ítems</h3>
                <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-200">
                  {detailData.items.length} artículos
                </span>
              </div>

              {detailData.items.length === 0 ? (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Sin ítems registrados.
                </span>
              ) : (
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-600 dark:border-neutral-600">
                      <th className="px-3 py-2 text-left font-semibold text-gray-500 dark:text-gray-300">
                        Insumo
                      </th>
                      <th className="px-3 py-2 text-right font-semibold text-gray-500 dark:text-gray-300">
                        Cantidad
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailData.items.map((item) => (
                      <tr
                        key={item.supply_request_item_id}
                        className="border-b border-slate-600 dark:border-neutral-600"
                      >
                        <td className="px-3 py-2">
                          {item.product_stock_name ?? "Producto"}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          {item.unit_measure_symbol
                            ? `${item.amount} ${item.unit_measure_symbol}`
                            : item.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {detailData.outflow_status === "PendingReview" ? (
              <div className="flex items-center justify-end gap-3 border-t border-slate-600 pt-4 dark:border-neutral-600">
                <Button
                  label="Anular"
                  size="small"
                  onClick={() => {
                    setDeclineObservations("");
                    setDeclineError("");
                    setIsDeclineModalOpen(true);
                  }}
                  className="rounded-md! h-10 px-4! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-400 dark:hover:border-red-500/60 hover:text-red-700 dark:hover:text-red-300 shadow-sm transition-all duration-200"
                />
                <Button
                  label="Aprobar"
                  size="small"
                  onClick={() => {
                    setApproveObservations("");
                    setSelectedReasonId("");
                    setApproveError("");
                    setIsApproveModalOpen(true);
                  }}
                  className="rounded-md! h-11 px-6! border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 hover:border-emerald-400 dark:hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-300 shadow-sm transition-all duration-200 text-[14px] font-semibold"
                />
              </div>
            ) : null}
          </div>
        )}
      </Modal>

      <ApproveRequestModal
        isOpen={isApproveModalOpen}
        onClose={() => {
          setIsApproveModalOpen(false);
          setApproveObservations("");
          setSelectedReasonId("");
          setApproveError("");
        }}
        reasonOptions={reasonOptions}
        isLoadingReasons={GetReasonsInventoryRemovalQuery.isPending}
        selectedReasonId={selectedReasonId}
        onReasonChange={setSelectedReasonId}
        observations={approveObservations}
        onObservationsChange={setApproveObservations}
        error={approveError}
        isPending={ApproveSupplyRequest.isPending}
        onConfirm={() => void handleApprove()}
      />

      <DeclineRequestModal
        isOpen={isDeclineModalOpen}
        onClose={() => {
          setIsDeclineModalOpen(false);
          setDeclineObservations("");
          setDeclineError("");
        }}
        observations={declineObservations}
        onObservationsChange={setDeclineObservations}
        error={declineError}
        isPending={DeclineSupplyRequest.isPending}
        onConfirm={() => void handleDecline()}
      />

      <Modal
        isOpen={isReabastecimientoOpen}
        onClose={() => setIsReabastecimientoOpen(false)}
        title="Solicitud de insumos"
        description="Gestión de solicitudes de insumos."
        variant="default"
        size="full"
        panelClassName="w-full max-w-none"
      >
        <div className="flex flex-col lg:flex-row gap-4 min-w-0">
          <div className="w-full lg:w-1/3 min-w-0 box-border flex flex-col gap-3 rounded-lg border border-slate-200 dark:border-slate-500 p-4 sm:p-6">
            <h3 className="p-0! m-0!">Solicitud de insumos</h3>
            <small className="text-gray-500 dark:text-gray-300 text-[12px] sm:text-sm leading-snug">
              Registra una solicitud de insumos de forma manual.
            </small>
            <SupplyRequestForm
              isSubmitting={RegisterSupplyRequestManual.isPending}
              showWarehouse
              showReasonUse
              showEquipment
              showCustomer
              showDuca
              onSubmit={handleSubmitSupplyRequest}
            />
          </div>

          <div className="w-full lg:w-2/3 min-w-0 box-border rounded-lg border border-slate-200 dark:border-slate-500 p-4 sm:p-6">
            <InventoryStocksTable isFuel={false} isMaterial />
          </div>
        </div>
      </Modal>

      {AlertComponent}
    </div>
  );
};
