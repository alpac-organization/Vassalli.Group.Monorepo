import { useCallback, useMemo, useState } from "react";

import { OutflowStatus as OutflowStatusValues } from "@app/core/enums/outflow-status.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import { Badges, Button, DataTable, Modal, Pagination, ScrollArea, SectionHeader, type TableColumn } from "@alpac/design-system";
import { InventoryStockStatus } from "@app/core/enums/inventory-stock-status.enum";
import { InventoryStockStatusColorBadges } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";
import { FileText, Truck, UserCheck, UserIcon, Users, UserX, Warehouse } from "lucide-react";
import { formatDateTime } from "@app/modules/Inventory/ui/pages/entry-output/components/entradas/components/entradas-detail-modal/entradas-detail-modal.utils";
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
import { getStatusBadgeClassName, getReasonBadgeClassName } from "../../utils/request-status";

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

const formatItemWithUnit = (qty: number | null | undefined, item: SupplyRequestItemDetail) => {
  const unit = item.unit_measure_name ?? item.unit_measure_symbol ?? "";
  const safeQty = qty ?? 0;
  const formatted = safeQty.toLocaleString("es-NI", {
    maximumFractionDigits: 3,
  });
  return unit ? `${formatted} ${unit}` : formatted;
};

const supplyRequestItemColumns: TableColumn<SupplyRequestItemDetail>[] = [
  {
    key: "product_code",
    label: "Código de producto",
    render: (item) =>
      item.product_code ? (
        <Badges
          color="info"
          className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono!"
          label={item.product_code}
        />
      ) : (
        "—"
      ),
  },
  {
    key: "product_stock_name",
    label: "Insumo",
    render: (item) => (
      <span className="font-medium text-slate-800 dark:text-slate-100">
        {item.product_stock_name ?? "—"}
      </span>
    ),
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
    render: (item) => (
      <span className="font-medium tabular-nums">
        {formatItemWithUnit(item.amount, item)}
      </span>
    ),
  },
  {
    key: "returned_quantity",
    label: "Devuelto",
    render: (item) => (
      <span className="font-medium tabular-nums text-amber-700 dark:text-amber-300">
        {formatItemWithUnit(item.returned_quantity ?? 0, item)}
      </span>
    ),
  },
  {
    key: "remaining_returnable_quantity",
    label: "Usado",
    render: (item) => {
      const used =
        item.remaining_returnable_quantity ??
        Math.max(0, item.amount - (item.returned_quantity ?? 0));
      return (
        <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
          {formatItemWithUnit(used, item)}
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

      <Modal
        isOpen={Boolean(selectedSupplyRequestId)}
        onClose={handleCloseDetail}
        variant="default"
        size="7xl"
        panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-5" aria-busy={isDetailLoading}>
            <div className="pr-10">
              <SectionHeader
                title={
                  detailData?.supply_request_code
                    ? `Solicitud: ${detailData.supply_request_code.toUpperCase()}`
                    : "Detalle de solicitud de inventario"
                }
                subtitle="Consulta la información general, responsables e insumos de la solicitud."
              >
                {detailData ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span>Estado:</span>
                      <Badges
                        color="info"
                        className={`${getStatusBadgeClassName(detailData.outflow_status)} whitespace-nowrap`}
                        label={
                          OutflowStatusValues[detailData.outflow_status]?.label ??
                          String(detailData.outflow_status)
                        }
                      />
                    </span>

                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span>Motivo de uso:</span>
                      <Badges
                        color="info"
                        className={`${getReasonBadgeClassName(detailData.reason_use)} whitespace-nowrap`}
                        label={
                          ReasonUseValues[detailData.reason_use]?.label ??
                          String(detailData.reason_use)
                        }
                      />
                    </span>

                    {(detailData.po_code ?? detailData.operational_order_information?.po_code) ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <span>Orden operativa:</span>
                        <Badges
                          color="info"
                          className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap"
                          label={
                            detailData.po_code ??
                            detailData.operational_order_information?.po_code ??
                            "—"
                          }
                        />
                      </span>
                    ) : null}
                  </>
                ) : null}
              </SectionHeader>
            </div>

            {isDetailLoading ? (
              <div className="py-8">
                <Loader title="Cargando detalle de la solicitud..." />
              </div>
            ) : !detailData ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-neutral-700 dark:text-slate-400">
                No se encontró información de la solicitud.
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3">
                  <SectionHeader
                    title="Información general"
                    subtitle="Almacén, área de trabajo, activo fijo, cliente y justificación de la solicitud."
                  />

                  <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <DetailField
                        label="Almacén y área"
                        value={
                          detailData.warehouse_information?.code ??
                          detailData.warehouse_code ??
                          "—"
                        }
                        description={
                          detailData.work_area_information?.work_area_name ??
                          detailData.work_area_name ??
                          "—"
                        }
                        icon={<Warehouse size={18} className={ICON_CLASS} aria-hidden />}
                      />

                      {detailData.equipment_information ? (
                        <DetailField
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
                          icon={<Truck size={18} className={ICON_CLASS} aria-hidden />}
                        />
                      ) : null}

                      {detailData.customer_information ? (
                        <DetailField
                          label="Cliente"
                          value={detailData.customer_information.legal_name ?? "—"}
                          icon={<Users size={18} className={ICON_CLASS} aria-hidden />}
                        />
                      ) : null}

                      {detailData.duca_or_transport_order ? (
                        <DetailField
                          label="DUCA / Orden de transporte"
                          value={detailData.duca_or_transport_order}
                          icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                        />
                      ) : null}

                      <DetailField
                        label="Justificación"
                        value={
                          detailData.justification ? (
                            <span className="whitespace-pre-line">{detailData.justification}</span>
                          ) : (
                            "—"
                          )
                        }
                        icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                        containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <SectionHeader
                    title="Responsables de la solicitud"
                    subtitle="Usuario solicitante y aprobación o anulación de la solicitud."
                  />

                  <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <DetailField
                        label="Solicitado por"
                        value={detailData.requested_by_user_name || "—"}
                        description={
                          detailData.created_at
                            ? `Solicitada: ${formatDateTime(detailData.created_at)}`
                            : undefined
                        }
                        avatar={
                          detailData.requested_by_user_name
                            ? {
                                label: detailData.requested_by_user_name,
                                pictureUrl: detailData.requested_by_user_picture_url || undefined,
                              }
                            : undefined
                        }
                        icon={
                          detailData.requested_by_user_name ? undefined : (
                            <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                          )
                        }
                      />

                      {detailData.approved_by_user_chief_name ? (
                        <DetailField
                          label="Aprobado por (Jefe)"
                          value={detailData.approved_by_user_chief_name}
                          description={
                            detailData.approved_at
                              ? `Aprobada: ${formatDateTime(detailData.approved_at)}`
                              : undefined
                          }
                          avatar={{
                            label: detailData.approved_by_user_chief_name,
                            pictureUrl:
                              detailData.approved_by_user_chief_picture_url || undefined,
                          }}
                        />
                      ) : null}

                      {detailData.annulled_by_user_chief_name ? (
                        <DetailField
                          label="Anulado por"
                          value={detailData.annulled_by_user_chief_name}
                          icon={<UserX size={18} className={ICON_CLASS} aria-hidden />}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="min-w-0 [&>div]:h-auto [&>div]:flex-none">
                  <DataTable
                    title="Información de insumos"
                    maxHeight="none"
                    toolbarEnd={
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
                        {detailData.items.length}{" "}
                        {detailData.items.length === 1 ? "insumo" : "insumos"}
                      </span>
                    }
                    data={detailData.items}
                    columns={supplyRequestItemColumns}
                  />
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cerrar"
            onClick={handleCloseDetail}
            className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
          />

          {detailData?.outflow_status === "Approved" ? (
            <Button
              type="button"
              size="giant"
              label="Generar documento"
              icon={<FileText size={16} />}
              onClick={() => void handleGenerateSupplyPdf()}
              isLoading={isGeneratingSupplyPdf}
              disabled={isDetailLoading || isGeneratingSupplyPdf}
              className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
            />
          ) : null}

          {detailData?.outflow_status === "PendingReview" ? (
            <>
              <Button
                type="button"
                size="giant"
                label="Anular"
                onClick={() => {
                  setDeclineObservations("");
                  setDeclineError("");
                  setIsDeclineModalOpen(true);
                }}
                className="h-11! w-full! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:border-red-300! hover:bg-red-100! sm:w-auto! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
              <Button
                type="button"
                size="giant"
                label="Aprobar"
                onClick={() => {
                  setApproveObservations("");
                  setSelectedReasonId("");
                  setApproveError("");
                  setIsApproveModalOpen(true);
                }}
                className="h-11! w-full! rounded-md! bg-emerald-600! px-6! text-[15px]! text-white! hover:bg-emerald-700! sm:w-auto!"
              />
            </>
          ) : detailData &&
            (detailData.can_generate_return ??
              (detailData.outflow_status === "Approved" &&
                detailData.inventory_output_status === "Dispatched")) ? (
            <Button
              type="button"
              size="giant"
              label="Generar devolución"
              onClick={() => setIsReturnModalOpen(true)}
              className="h-11! w-full! rounded-md! bg-amber-600! px-6! text-[15px]! text-white! hover:bg-amber-700! sm:w-auto!"
            />
          ) : null}
        </footer>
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
