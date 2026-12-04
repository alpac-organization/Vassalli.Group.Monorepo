import { useCallback, useMemo, useState } from "react";

import type { OutflowStatus } from "@app/core/enums/outflow-status.enum";
import { OutflowStatus as OutflowStatusValues } from "@app/core/enums/outflow-status.enum";
import { Avatar, Badges, Button, ContextMenu, DataTable, Modal, Pagination, SectionHeader } from "@alpac/design-system";
import { FileText } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { FuelRequestPDF } from "./reports/fuel-request-pdf/fuel-request-pdf";

import { Loader } from "@app/shared/components/loaders/loader";
import { formatSpanishDateTime } from "@app/shared/utils/date.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";
import { useFuelRequests } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useFuelRequests";
import { useFuelRequestDetail } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useFuelRequestDetail";
import { useSupplyRequestDecision } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useSupplyRequestDecision";
import { useRegisterFuelRequest } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useRegisterFuelRequest";
import type { RegisterFuelRequest } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/fuel-requests/register-fuel-request.request";
import { FuelRequestForm } from "./fuel-request-form/fuel-request-form";
import { InventoryStocksTable } from "./inventory-stocks-table/inventory-stocks-table";
import { useReasonsInventoryRemoval } from "@app/modules/Inventory/ui/hooks/useReasonsInventoryRemoval";
import type { useReasonsInventoryRemovalProps } from "@app/modules/Inventory/application/interfaces/hooks/useReasonsInventoryRemovalProps";

import { FuelRequestsSectionFilters } from "./fuel-requests-section-filters";
import type { FuelRequestsFilters } from "./fuel-requests-section-filters.types";
import type { FuelRequestDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/fuel-requests/fuel-requests.response";

import { ModalInfoField as SharedModalInfoField } from "@app/shared/components/modal-info-field/modal-info-field";
import { ApproveRequestModal } from "../approve-request-modal/approve-request-modal";
import { DeclineRequestModal } from "../decline-request-modal/decline-request-modal";
import { CreateReturnModal } from "@app/modules/Inventory/ui/pages/entry-output/components/returns/create-return-modal";
import { REQUEST_STATUS_TABS, getStatusBadgeClassName } from "../../utils/request-status";
import { StatusTabsOverlay } from "@app/shared/components/status-tabs-overlay/status-tabs-overlay";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const DEFAULT_FUEL_FILTERS: FuelRequestsFilters = {
  page_number: 1,
  page_size: 10,
};

function ModalInfoField(props: { label: string; value: React.ReactNode }) {
  return <SharedModalInfoField {...props} valueClassName="text-[15px]" />;
}

export const CombustibleRequests = function () {
  const { companyId, moduleCode, branchCode } = useUserStore();

  const CORINTO_BRANCH_CODES = ["ALP-CTO"];
  const isCorinto = CORINTO_BRANCH_CODES.some((code) =>
    (branchCode ?? "").toUpperCase().includes(code),
  );

  const [filters, setFilters] = useState<FuelRequestsFilters>(DEFAULT_FUEL_FILTERS);
  const [selectedFuelRequestId, setSelectedFuelRequestId] = useState<string | null>(null);
  const [isGeneratingFuelPdf, setIsGeneratingFuelPdf] = useState(false);
  const [isReabastecimientoOpen, setIsReabastecimientoOpen] = useState(false);

  const { RegisterFuelRequest } = useRegisterFuelRequest();

  const handleSubmitFuelRequest = async (data: {
    equipment_id: string;
    warehouse_id?: string;
    product_stock_id: string;
    requested_quantity: number;
    mileage?: number;
    engine_hours?: number;
    justification: string;
    customer_id?: string;
  }): Promise<boolean> => {
    if (!companyId || !moduleCode) return false;

    const payload: RegisterFuelRequest = {
      company_id: companyId,
      module_code: moduleCode,
      justification: data.justification,
      equipment_id: data.equipment_id,
      warehouse_id: data.warehouse_id,
      product_stock_id: data.product_stock_id,
      requested_quantity: data.requested_quantity,
      mileage: data.mileage,
      engine_hours: data.engine_hours,
      customer_id: data.customer_id,
    };

    try {
      const code = await RegisterFuelRequest.mutateAsync(payload);
      handleRequestSuccess(
        `Solicitud de combustible registrada exitosamente.\nCódigo: ${code}`,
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

  const { AlertComponent, handleRequestSuccess, handleRequestError } = useAlertState();
  const { ApproveSupplyRequest: ApproveFuelRequest, DeclineSupplyRequest: DeclineFuelRequest } =
    useSupplyRequestDecision({
      listKey: "fuel-requests",
      detailKey: "fuel-request-detail",
    });

  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnTargetFuelRequestId, setReturnTargetFuelRequestId] = useState<string | null>(null);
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
    if (!selectedFuelRequestId || !selectedReasonId) {
      setApproveError("Selecciona un motivo de salida de inventario.");
      return;
    }
    setApproveError("");
    try {
      await ApproveFuelRequest.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        supply_request_id: selectedFuelRequestId,
        code: detailData?.fuel_request_code ?? "",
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
      console.error("Approve fuel request error", error);
    }
  };

  const handleDecline = async () => {
    if (!selectedFuelRequestId) return;
    setDeclineError("");
    try {
      await DeclineFuelRequest.mutateAsync({
        company_id: companyId,
        module_code: moduleCode,
        supply_request_id: selectedFuelRequestId,
        code: detailData?.fuel_request_code ?? "",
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
      console.error("Decline fuel request error", error);
    }
  };

  const equipmentPayload = useMemo(
    () => ({ company_id: companyId ?? "", module_code: moduleCode ?? "", page_size: 100, page_number: 1 }),
    [companyId, moduleCode],
  );

  const { GetEquipments } = useEquipment(equipmentPayload);

  const equipmentOptions = useMemo(
    () =>
      (GetEquipments.data?.data ?? []).map((equipment) => ({
        value: equipment.equipment_id,
        label: [equipment.equipment_code, equipment.equipment_brand, equipment.equipment_model]
          .filter(Boolean)
          .join(" - ") || equipment.equipment_id,
      })),
    [GetEquipments.data],
  );

  const payloadGetFuelRequestsRequest = useMemo(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      ...filters,
      page_number: filters.page_number ?? 1,
      page_size: filters.page_size ?? 10,
    }),
    [companyId, moduleCode, filters],
  );

  const { GetFuelRequestsQuery } = useFuelRequests({
    payloadGetFuelRequestsRequest,
  });

  const { data: fuelRequestsData, isPending, isFetching } = GetFuelRequestsQuery;
  const memoizedRows = useMemo(() => fuelRequestsData?.data ?? [], [fuelRequestsData?.data]);

  const { GetFuelRequestDetailQuery } = useFuelRequestDetail({
    payloadGetFuelRequestDetailRequest: selectedFuelRequestId
      ? { company_id: companyId, module_code: moduleCode, fuel_request_id: selectedFuelRequestId }
      : undefined,
  });

  const { GetFuelRequestDetailQuery: GetReturnFuelRequestDetailQuery } = useFuelRequestDetail({
    payloadGetFuelRequestDetailRequest: returnTargetFuelRequestId
      ? { company_id: companyId, module_code: moduleCode, fuel_request_id: returnTargetFuelRequestId }
      : undefined,
  });

  const detailData = GetFuelRequestDetailQuery.data;
  const isDetailLoading =
    GetFuelRequestDetailQuery.isPending || GetFuelRequestDetailQuery.isFetching;

  const columns = useMemo(
    () => [
      {
        key: "fuel_request_code",
        label: "Código de solicitud",
        render: (item: FuelRequestDto) => <span>{item.fuel_request_code}</span>,
      },
      {
        key: "equipment_code",
        label: "Activo Fijo",
        render: (item: FuelRequestDto) => (
          <span>
            {[item.equipment_code, item.equipment_brand, item.equipment_model]
              .filter(Boolean)
              .join(" - ") || "—"}
          </span>
        ),
      },
      {
        key: "requested_by_user_name",
        label: "Solicitante",
        render: (item: FuelRequestDto) => (
          <Avatar
            label={item.requested_by_user_name || "—"}
            description={item.requested_by_user_email || undefined}
            pictureUrl={item.requested_by_user_picture_url || undefined}
          />
        ),
      },
      {
        key: "outflow_status",
        label: "Estado",
        render: (item: FuelRequestDto) => (
          <Badges
            color="info"
            className={getStatusBadgeClassName(item.outflow_status)}
            label={OutflowStatusValues[item.outflow_status]?.label ?? String(item.outflow_status)}
          />
        ),
      },
      {
        key: "created_at",
        label: "Fecha - Hora de solicitud",
        render: (item: FuelRequestDto) => {
          const datePart = item.created_at ? item.created_at.slice(0, 10) : "";
          const timePart = item.created_at ? item.created_at.slice(11, 19) : "";
          return <span>{formatSpanishDateTime(datePart, timePart)}</span>;
        },
      },
      {
        key: "actions",
        label: "Acciones",
        render: (item: FuelRequestDto) => (
          <ContextMenu
            triggerClassName={contextMenuButton}
            items={[
              {
                label: "Ver detalle",
                onClick: () => setSelectedFuelRequestId(item.fuel_request_id),
              },
              ...((item.can_generate_return ?? item.outflow_status === "Approved")
                ? [
                    {
                      label: "Generar devolución",
                      onClick: () => {
                        setReturnTargetFuelRequestId(item.fuel_request_id);
                        setIsReturnModalOpen(true);
                      },
                    },
                  ]
                : []),
            ]}
            openUpOnMobile
          />
        ),
      },
    ],
    [],
  );

  const selectedStatusTab = filters.status ?? "";

  const handleApplyFilters = (newFilters: FuelRequestsFilters) => {
    setFilters({
      ...newFilters,
      page_number: 1,
    });
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FUEL_FILTERS);
  };

  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page_number: page }));
  }, []);

  const handleStatusTabChange = useCallback((status: string) => {
    setFilters((prev) => ({
      ...prev,
      status: (status || undefined) as OutflowStatus | undefined,
      page_number: 1,
    }));
  }, []);

  const handleCloseDetail = useCallback(() => setSelectedFuelRequestId(null), []);

  const handleGenerateFuelPdf = useCallback(async () => {
    if (!detailData) return;
    try {
      setIsGeneratingFuelPdf(true);
      const blob = await pdf(<FuelRequestPDF data={detailData} />).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      handleRequestError(error, "Error");
    } finally {
      setIsGeneratingFuelPdf(false);
    }
  }, [detailData, handleRequestError]);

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

      <FuelRequestsSectionFilters
        filters={filters}
        machineryOptions={equipmentOptions}
        isMachineryLoading={GetEquipments.isPending || GetEquipments.isFetching}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <div className="relative">
        <DataTable
          isLoading={isPending || isFetching}
          title="Solicitudes de combustible"
          data={memoizedRows}
          columns={columns}
          pagination={
            <Pagination
              pageSize={fuelRequestsData?.page_size ?? 0}
              totalRecords={fuelRequestsData?.total ?? 0}
              currentPage={fuelRequestsData?.page_number ?? 0}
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
        isOpen={Boolean(selectedFuelRequestId)}
        onClose={handleCloseDetail}
        title="Detalle de solicitud de combustible"
        description="Consulta la información general y auditoría de la solicitud."
        variant="default"
        size="2xl"
      >
        {isDetailLoading ? (
          <div className="py-8">
            <Loader title="Cargando detalle..." />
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
                  label={detailData.fuel_request_code}
                />
                {detailData.outflow_status === "Approved" ? (
                  <button
                    type="button"
                    onClick={() => void handleGenerateFuelPdf()}
                    disabled={isGeneratingFuelPdf}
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
                  label="ACTIVO FIJO"
                  value={
                    [
                      detailData.equipment_code,
                      detailData.equipment_brand,
                      detailData.equipment_model,
                    ]
                      .filter(Boolean)
                      .join(" - ") || "—"
                  }
                />
                {detailData.warehouse_information ? (
                  <ModalInfoField
                    label="ALMACÉN"
                    value={detailData.warehouse_information.code ?? detailData.warehouse_information.warehouse_id ?? "—"}
                  />
                ) : null}
                {detailData.mileage != null || detailData.previous_mileage != null ? (
                  <ModalInfoField
                    label="KILOMETRAJE"
                    value={
                      <div className="flex flex-col gap-1">
                        <div>
                          <span className="text-xs text-slate-400">Anterior: </span>
                          {detailData.previous_mileage != null ? `${detailData.previous_mileage} km` : "—"}
                        </div>
                        <div>
                          <span className="text-xs text-slate-400">Actual: </span>
                          {detailData.mileage != null ? `${detailData.mileage} km` : "—"}
                        </div>
                      </div>
                    }
                  />
                ) : null}
                {detailData.engine_hours != null || detailData.previous_engine_hours != null ? (
                  <ModalInfoField
                    label="HORAS MOTOR"
                    value={
                      <div className="flex flex-col gap-1">
                        <div>
                          <span className="text-xs text-slate-400">Anterior: </span>
                          {detailData.previous_engine_hours != null ? `${detailData.previous_engine_hours} hrs` : "—"}
                        </div>
                        <div>
                          <span className="text-xs text-slate-400">Actual: </span>
                          {detailData.engine_hours != null ? `${detailData.engine_hours} hrs` : "—"}
                        </div>
                      </div>
                    }
                  />
                ) : null}
                <ModalInfoField
                  label="PRODUCTO SOLICITADO"
                  value={detailData.product_stock_name ?? "—"}
                />
                <ModalInfoField
                  label="CANTIDAD SOLICITADA"
                  value={
                    <>
                      {Number(detailData.requested_quantity).toLocaleString(
                        "es-NI",
                        { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                      )}{" "}
                      {detailData.unit_measure_symbol}
                      <div className="text-xs text-slate-400">
                        (
                        {Number(detailData.requested_quantity_litters).toLocaleString(
                          "es-NI",
                          { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                        )}{" "}
                        L)
                      </div>
                    </>
                  }
                />
                {isCorinto ? (
                  <ModalInfoField
                    label="CLIENTE"
                    value={detailData.customer_information?.legal_name ?? "—"}
                  />
                ) : null}
                <ModalInfoField
                  label="SOLICITANTE"
                  value={detailData.requested_by_user_name ?? "—"}
                />
                <div className="sm:col-span-2">
                  <div className="mt-4 rounded-md bg-[#303846] p-3">
                    <p className="mb-1 text-[10px] font-semibold text-[#91A0B5]">
                      JUSTIFICACIÓN
                    </p>
                    <p className="text-[13px] text-[#E2E8F0]">
                      {detailData.justification ?? "—"}
                    </p>
                  </div>
                </div>
                {detailData.approved_by_user_chief_name ? (
                  <>
                    <ModalInfoField
                      label="APROBADO POR"
                      value={detailData.approved_by_user_chief_name}
                    />
                    <ModalInfoField
                      label="FECHA DE SOLICITUD"
                      value={
                        detailData.created_at
                          ? formatSpanishDateTime(
                            detailData.created_at.slice(0, 10),
                            detailData.created_at.slice(11, 19),
                          )
                          : "—"
                      }
                    />
                  </>
                ) : null}
                {detailData.annulled_by_user_chief_name ? (
                  <>
                    <ModalInfoField
                      label="ANULADO POR"
                      value={detailData.annulled_by_user_chief_name}
                    />
                    <ModalInfoField
                      label="FECHA DE SOLICITUD"
                      value={
                        detailData.created_at
                          ? formatSpanishDateTime(
                            detailData.created_at.slice(0, 10),
                            detailData.created_at.slice(11, 19),
                          )
                          : "—"
                      }
                    />
                  </>
                ) : null}
                {!detailData.approved_by_user_chief_name && !detailData.annulled_by_user_chief_name ? (
                  <ModalInfoField
                    label="FECHA DE SOLICITUD"
                    value={
                      detailData.created_at
                        ? formatSpanishDateTime(
                          detailData.created_at.slice(0, 10),
                          detailData.created_at.slice(11, 19),
                        )
                        : "—"
                    }
                  />
                ) : null}
              </div>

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
          setReturnTargetFuelRequestId(null);
        }}
        isLoadingDetail={
          Boolean(returnTargetFuelRequestId) &&
          (GetReturnFuelRequestDetailQuery.isPending ||
            GetReturnFuelRequestDetailQuery.isFetching)
        }
        fuelRequestDetail={
          returnTargetFuelRequestId ? GetReturnFuelRequestDetailQuery.data : detailData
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
      isPending={ApproveFuelRequest.isPending}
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
      isPending={DeclineFuelRequest.isPending}
      onConfirm={() => void handleDecline()}
    />

      <Modal
        isOpen={isReabastecimientoOpen}
        onClose={() => setIsReabastecimientoOpen(false)}
        title="Solicitud de combustible"
        description="Selecciona el equipo y la cantidad. Revisa las existencias disponibles antes de registrar la solicitud."
        variant="form"
        size="8xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pb-1 pr-1 lg:flex-row lg:items-start">
          <section className="flex w-full min-w-0 flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-neutral-600 sm:p-5 lg:w-2/5">
            <SectionHeader
              title="Datos de la solicitud"
              subtitle="Completa la información y registra el combustible solicitado."
            />
            <FuelRequestForm
              isSubmitting={RegisterFuelRequest.isPending}
              onSubmit={handleSubmitFuelRequest}
            />
          </section>

          <section className="flex w-full min-w-0 flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-neutral-600 sm:p-5 lg:w-3/5">
            <SectionHeader
              title="Combustible disponible"
              subtitle="Consulta la existencia, stock mínimo y máximo antes de solicitar."
            />
            <div className="min-w-0">
              <InventoryStocksTable />
            </div>
          </section>
        </div>
      </Modal>

      {AlertComponent}
    </div>
  );
};