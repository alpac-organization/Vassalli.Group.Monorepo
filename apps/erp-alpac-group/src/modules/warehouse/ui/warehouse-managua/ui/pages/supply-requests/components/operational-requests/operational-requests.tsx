import { useCallback, useMemo, useState } from "react";

import type { OutflowStatus } from "@app/core/enums/outflow-status.enum";
import { OutflowStatus as OutflowStatusValues } from "@app/core/enums/outflow-status.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import { Avatar, Badges, Button, DataTable, Modal, Pagination, SectionHeader, type TableColumn } from "@alpac/design-system";
import { InventoryStockStatus } from "@app/core/enums/inventory-stock-status.enum";
import { InventoryStockStatusColorBadges } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";
import { Building2, CalendarDays, ClipboardList, FileText, Truck, UserCheck, Users, UserX, Warehouse } from "lucide-react";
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
import type { SupplyRequestDetailDto, SupplyRequestItemDetail } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/supply-requests/supply-requests.response";

import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { ApproveRequestModal } from "../approve-request-modal/approve-request-modal";
import { DeclineRequestModal } from "../decline-request-modal/decline-request-modal";
import { CreateReturnModal } from "@app/modules/Inventory/ui/pages/entry-output/components/returns/create-return-modal";
import { SupplyRequestPDF } from "./reports/supply-request-pdf/supply-request-pdf";
import { REQUEST_STATUS_TABS, getStatusBadgeClassName, getReasonBadgeClassName } from "../../utils/request-status";
import { StatusTabsOverlay } from "@app/shared/components/status-tabs-overlay/status-tabs-overlay";

const supplyRequestItemColumns: TableColumn<SupplyRequestItemDetail>[] = [
  {
    key: "product_stock_name",
    label: "Insumo",
    render: (item) => item.product_stock_name ?? "—",
  },
  {
    key: "product_code",
    label: "Código",
    render: (item) => item.product_code ?? "—",
  },
  {
    key: "unit_measure_name",
    label: "Unidad de medida",
    render: (item) =>
      item.unit_measure_name ?? item.unit_measure_symbol ?? "—",
  },
  {
    key: "cost_center_name",
    label: "Centro de costo",
    render: (item) => item.cost_center_name ?? "—",
  },
  {
    key: "status",
    label: "Estado",
    render: (item) =>
      item.status ? (
        <Badges
          color="info"
          className={InventoryStockStatusColorBadges[item.status]}
          label={InventoryStockStatus[item.status]?.label ?? String(item.status)}
        />
      ) : (
        "—"
      ),
  },
  {
    key: "amount",
    label: "Solicitado",
    render: (item) => <span className="font-medium">{item.amount}</span>,
  },
  {
    key: "returned_quantity",
    label: "Devuelto",
    render: (item) => (
      <span className="font-medium text-amber-700 dark:text-amber-300">
        {item.returned_quantity ?? 0}
      </span>
    ),
  },
  {
    key: "remaining_returnable_quantity",
    label: "Usado (devolvible)",
    render: (item) => {
      const used =
        item.remaining_returnable_quantity ??
        Math.max(0, item.amount - (item.returned_quantity ?? 0));
      return (
        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
          {used}
        </span>
      );
    },
  },
];

export const OperationalRequests = function () {
  const { companyId, moduleCode } = useUserStore();

  const [filters, setFilters] = useState<OperationalRequestsFilters>(DEFAULT_OPERATIONAL_FILTERS);
  const [selectedSupplyRequestId, setSelectedSupplyRequestId] = useState<string | null>(null);
  const [isReabastecimientoOpen, setIsReabastecimientoOpen] = useState(false);
  const [isGeneratingSupplyPdf, setIsGeneratingSupplyPdf] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnTargetSupplyRequestId, setReturnTargetSupplyRequestId] = useState<string | null>(null);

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

  const getErrorMessage = (error: unknown) => {
    if (typeof error !== "object" || error === null) return "Error desconocido";

    const candidate = error as {
      response?: { data?: { error?: { description?: string }; message?: string } };
      message?: string;
    };

    return (
      candidate.response?.data?.error?.description ||
      candidate.response?.data?.message ||
      candidate.message ||
      "Error desconocido"
    );
  };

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

  const handleGenerateReturn = useCallback(
    (item: { supply_request_id: string }) => {
      setReturnTargetSupplyRequestId(item.supply_request_id);
      setIsReturnModalOpen(true);
    },
    [],
  );

  const columns = useMemo(
    () => GetOperationalSupplyRequestColumnsToTable(handleViewDetail, handleGenerateReturn),
    [handleViewDetail, handleGenerateReturn],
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

  const { GetSupplyRequestDetailQuery: GetReturnSupplyRequestDetailQuery } = useSupplyRequestDetail({
    payloadGetSupplyRequestDetailRequest: returnTargetSupplyRequestId
      ? {
          company_id: companyId,
          module_code: moduleCode,
          supply_request_id: returnTargetSupplyRequestId,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <SectionHeader
            title="Filtros de búsqueda"
            subtitle="Utiliza los filtros de búsqueda para una búsqueda más rápida."
          />
        </div>
        <Button
          label="+ Solicitar"
          size="giant"
          onClick={() => setIsReabastecimientoOpen(true)}
          className="shrink-0"
        />
      </div>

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
        size="5xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col"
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
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-3 dark:border-neutral-600">
              <h3 className="text-[13px] font-semibold text-slate-600 dark:text-slate-200">
                Solicitante
              </h3>

              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-neutral-700 dark:bg-neutral-900/40 sm:flex-row sm:items-center sm:justify-between">
                <Avatar
                  label={detailData.requested_by_user_name || "—"}
                  description={detailData.requested_by_user_email || undefined}
                  pictureUrl={detailData.requested_by_user_picture_url || undefined}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DetailField
                    compact
                    icon={<Building2 size={16} />}
                    label="Área"
                    value={
                      detailData.work_area_information?.work_area_name ??
                      detailData.work_area_name ??
                      "—"
                    }
                  />
                  <DetailField
                    compact
                    icon={<CalendarDays size={16} />}
                    label="Fecha de solicitud"
                    value={
                      detailData.created_at
                        ? new Date(detailData.created_at).toLocaleDateString()
                        : "—"
                    }
                  />
                </div>
              </div>

              <h3 className="text-[13px] font-semibold text-slate-600 dark:text-slate-200">
                Información de la solicitud
              </h3>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 dark:border-neutral-700 sm:grid-cols-2 lg:grid-cols-3">
                <DetailField
                  compact
                  icon={<Warehouse size={16} />}
                  label="Almacén"
                  value={
                    detailData.warehouse_information?.code ??
                    detailData.warehouse_code ??
                    "—"
                  }
                />
                <DetailField
                  compact
                  icon={<ClipboardList size={16} />}
                  label="Motivo de uso"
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
                {detailData.equipment_information ? (
                  <DetailField
                    compact
                    icon={<Truck size={16} />}
                    label="Activo fijo"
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
                  <DetailField
                    compact
                    icon={<Users size={16} />}
                    label="Cliente"
                    value={detailData.customer_information.legal_name ?? "—"}
                  />
                ) : null}
                {detailData.duca_or_transport_order ? (
                  <DetailField
                    compact
                    icon={<FileText size={16} />}
                    label="DUCA / Orden de transporte"
                    value={detailData.duca_or_transport_order}
                  />
                ) : null}
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2 dark:border-neutral-700 dark:bg-neutral-900/40">
                <FileText className="mt-0.5 shrink-0 text-slate-400" size={14} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Justificación
                  </span>
                  <p className="m-0 max-h-16 overflow-y-auto text-[12px] leading-snug text-slate-700 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:text-slate-200">
                    {detailData.justification ?? "—"}
                  </p>
                </div>
              </div>

              {detailData.approved_by_user_chief_name ||
              detailData.annulled_by_user_chief_name ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {detailData.approved_by_user_chief_name ? (
                    <DetailField
                      compact
                      icon={<UserCheck size={16} />}
                      label="Aprobado por"
                      value={detailData.approved_by_user_chief_name}
                    />
                  ) : null}
                  {detailData.annulled_by_user_chief_name ? (
                    <DetailField
                      compact
                      icon={<UserX size={16} />}
                      label="Anulado por"
                      value={detailData.annulled_by_user_chief_name}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-600 pt-3 dark:border-neutral-600">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-slate-600 dark:text-slate-200">Ítems</h3>
                <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-200">
                  {detailData.items.length} artículos
                </span>
              </div>

              <DataTable
                data={detailData.items}
                columns={supplyRequestItemColumns}
              />
            </div>

            {detailData.outflow_status === "PendingReview" ? (
              <div className="flex items-center justify-end gap-3 border-t border-slate-600 pt-3 dark:border-neutral-600">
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
            ) : (detailData.can_generate_return ??
                (detailData.outflow_status === "Approved" &&
                  detailData.inventory_output_status === "Dispatched")) ? (
              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-neutral-700">
                <Button
                  label="Generar devolución"
                  size="small"
                  onClick={() => setIsReturnModalOpen(true)}
                  className="rounded-md! h-10 px-5! border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 hover:border-amber-400 dark:hover:border-amber-500/60 shadow-sm transition-all duration-200 text-[14px] font-semibold"
                />
              </div>
            ) : null}
          </div>
        )}
      </Modal>

      <CreateReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => {
          setIsReturnModalOpen(false);
          setReturnTargetSupplyRequestId(null);
        }}
        isLoadingDetail={
          Boolean(returnTargetSupplyRequestId) &&
          (GetReturnSupplyRequestDetailQuery.isPending ||
            GetReturnSupplyRequestDetailQuery.isFetching)
        }
        supplyRequestDetail={
          returnTargetSupplyRequestId ? GetReturnSupplyRequestDetailQuery.data : detailData
        }
        onSuccess={(message) => handleRequestSuccess(message)}
        onError={(err) => handleRequestError(err)}
      />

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
        description="Selecciona los insumos y cantidades. Revisa las existencias disponibles antes de registrar la solicitud."
        variant="form"
        size="8xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pb-1 pr-1 lg:flex-row lg:items-start">
          <section className="flex w-full min-w-0 flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-neutral-600 sm:p-5 lg:w-2/5">
            <SectionHeader
              title="Datos de la solicitud"
              subtitle="Completa la información y agrega los insumos solicitados."
            />
            <SupplyRequestForm
              isSubmitting={RegisterSupplyRequestManual.isPending}
              showWarehouse
              showReasonUse
              showEquipment
              showCustomer
              showDuca
              onSubmit={handleSubmitSupplyRequest}
            />
          </section>

          <section className="flex w-full min-w-0 flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-neutral-600 sm:p-5 lg:w-3/5">
            <SectionHeader
              title="Insumos disponibles"
              subtitle="Consulta la existencia, stock mínimo y máximo antes de solicitar."
            />
            <div className="min-w-0">
              <InventoryStocksTable isFuel={false} />
            </div>
          </section>
        </div>
      </Modal>

      {AlertComponent}
    </div>
  );
};
