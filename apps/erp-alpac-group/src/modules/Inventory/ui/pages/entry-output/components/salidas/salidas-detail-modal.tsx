import { Loader } from "@app/shared/components/loaders/loader";
import { ModalInfoField } from "@app/shared/components/modal-info-field/modal-info-field";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Avatar, Badges, Button, DataTable, Modal, type TableColumn } from "@alpac/design-system";
import { pdf } from "@react-pdf/renderer";
import { Building2, CalendarDays, ClipboardList, FileText, Gauge, Package, Truck, Users, Wallet, Warehouse } from "lucide-react";
import { InventoryOutputPDF } from "./reports/inventory-output-pdf/inventory-output-pdf";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";

import { InventoryOutputsStatus } from "@app/core/enums/inventory-output-status.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";
import {
  ReferenceType,
  resolveReferenceTypeMeta,
} from "@app/core/enums/reference-type.enum";

const STATUS_BADGE_CLASS_NAME: Record<InventoryOutputsStatus, string> = {
  OutputPending:
    "bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
  Dispatched:
    "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
  InProgress:
    "bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
  Rejected:
    "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
};

const REQUEST_TYPE_LABEL: Record<string, string> = {
  Supply: "Insumos",
  Fuel: "Combustibles",
};

import type {
  InventoryOutputDto,
  InventoryOutputKardexMovement,
  InventoryOutputSupplyRequestDetail,
  InventoryOutputFuelRequestDetail,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-outputs.response";
import { useState } from "react";
import {
  RETURN_REASON_LABEL,
  RETURN_STATUS_BADGE_CLASS,
  RETURN_STATUS_LABEL,
} from "../returns/returns.constants";
import type { SalidasDetailModalProps } from "./salidas-detail-modal.types";

const labelForStatus = (status?: string | null) => {
  if (!status) return "—";
  const value = InventoryOutputsStatus[status as keyof typeof InventoryOutputsStatus];
  return value?.label ?? status;
};

const SupplyRequestBlock = function ({
  detail,
  selectedOutput,
  requestedByUserEmail,
  approvedByUserEmail,
}: {
  detail?: InventoryOutputSupplyRequestDetail | null;
  selectedOutput?: InventoryOutputDto | null;
  requestedByUserEmail?: string | null;
  approvedByUserEmail?: string | null;
}) {
  if (!detail) {
    return (
      <span className="text-sm text-slate-500 dark:text-slate-400">
        No se encontró información de la solicitud de insumos.
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badges
            color="info"
            className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
            label={detail.supply_request_code ?? "—"}
          />
          <Badges
            color="info"
            className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
            label={detail.operational_order_information?.po_code ?? detail.po_code ?? "—"}
          />
          <Badges
            color="info"
            className="bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800"
            label={
              ReasonUseValues[
                detail.reason_use as keyof typeof ReasonUseValues
              ]?.label ??
              detail.reason_use ??
              "—"
            }
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 dark:border-neutral-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Solicitado por
          </span>
          <Avatar
            label={detail.requested_by_user_name || "—"}
            description={requestedByUserEmail ?? undefined}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailField
            compact
            icon={<Building2 size={16} />}
            label="Área"
            value={selectedOutput?.work_area_name ?? detail.work_area_name ?? "—"}
          />
          <DetailField
            compact
            icon={<CalendarDays size={16} />}
            label="Fecha de solicitud"
            value={
              detail.created_at
                ? new Date(detail.created_at).toLocaleString()
                : "—"
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <DetailField
          compact
          icon={<Warehouse size={16} />}
          label="Almacén"
          value={detail.warehouse_information?.code ?? detail.warehouse_code ?? "—"}
        />
        <DetailField
          compact
          icon={<Wallet size={16} />}
          label="Centro de costo"
          value={selectedOutput?.cost_center_name ?? "—"}
        />
        <DetailField
          compact
          icon={<ClipboardList size={16} />}
          label="Razón de salida"
          value={selectedOutput?.reasons_inventory_removal_description ?? "—"}
        />
        {detail.equipment_information?.code || detail.equipment_information?.brand || detail.equipment_information?.model ? (
          <DetailField
            compact
            icon={<Truck size={16} />}
            label="Activo fijo"
            value={
              [
                detail.equipment_information?.code,
                detail.equipment_information?.brand,
                detail.equipment_information?.model,
              ]
                .filter(Boolean)
                .join(" - ") || "—"
            }
          />
        ) : null}
        {detail.customer_information?.legal_name ? (
          <DetailField
            compact
            icon={<Users size={16} />}
            label="Cliente"
            value={detail.customer_information.legal_name}
          />
        ) : null}
        {detail.duca_or_transport_order ? (
          <DetailField
            compact
            icon={<FileText size={16} />}
            label="DUCA / Orden de transporte"
            value={detail.duca_or_transport_order}
          />
        ) : null}
        <div className="flex flex-col gap-1 rounded-lg border border-slate-200 px-3 py-2 dark:border-neutral-700">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Aprobado por
          </span>
          <Avatar
            label={detail.approved_by_user_chief_name || "—"}
            description={approvedByUserEmail ?? undefined}
          />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-4 rounded-md border border-slate-200 p-3 dark:border-neutral-700 md:grid-cols-2">
        <div className="flex flex-col gap-2 md:pr-4 md:border-r md:border-slate-200 dark:md:border-neutral-700">
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            JUSTIFICACIÓN DE SOLICITUD
          </p>
          <p className="text-[13px] text-slate-700 dark:text-slate-200">
            {detail.justification ?? "Sin justificación."}
          </p>
        </div>
        <div className="flex flex-col gap-2 md:pl-4">
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            OBSERVACIONES DE APROBADO
          </p>
          <p className="text-[13px] text-slate-700 dark:text-slate-200">
            {selectedOutput?.observations ?? "Sin observaciones."}
          </p>
        </div>
      </div>
    </div>
  );
};

const FuelRequestBlock = function ({
  detail,
  selectedOutput,
  requestedByUserEmail,
  approvedByUserEmail,
}: {
  detail?: InventoryOutputFuelRequestDetail | null;
  selectedOutput?: InventoryOutputDto | null;
  requestedByUserEmail?: string | null;
  approvedByUserEmail?: string | null;
}) {
  const { branchCode } = useUserStore();
  const CORINTO_BRANCH_CODES = ["ALP-CTO"];
  const isCorinto = CORINTO_BRANCH_CODES.some((code) =>
    (branchCode ?? "").toUpperCase().includes(code),
  );

  if (!detail) {
    return (
      <span className="text-sm text-slate-500 dark:text-slate-400">
        No se encontró información de la solicitud de combustible.
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badges
          color="info"
          className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
          label={detail.fuel_request_code ?? "—"}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 dark:border-neutral-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Solicitado por
          </span>
          <Avatar
            label={detail.requested_by_user_name || "—"}
            description={requestedByUserEmail ?? undefined}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailField
            compact
            icon={<Building2 size={16} />}
            label="Área"
            value={selectedOutput?.work_area_name ?? detail.work_area_information?.work_area_name ?? "—"}
          />
          <DetailField
            compact
            icon={<CalendarDays size={16} />}
            label="Fecha de solicitud"
            value={
              detail.created_at
                ? new Date(detail.created_at).toLocaleString()
                : "—"
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <DetailField
          compact
          icon={<Warehouse size={16} />}
          label="Almacén"
          value={detail.warehouse_information?.code ?? "—"}
        />
        <DetailField
          compact
          icon={<Wallet size={16} />}
          label="Centro de costo"
          value={selectedOutput?.cost_center_name ?? detail.cost_center_information?.cost_center_name ?? detail.cost_center_information?.cost_center_code ?? "—"}
        />
        <DetailField
          compact
          icon={<Truck size={16} />}
          label="Activo fijo"
          value={
            [
               detail.equipment_information?.code ?? detail.machinery_code,
               detail.equipment_information?.brand ?? detail.machinery_brand,
               detail.equipment_information?.model ?? detail.machinery_model,
             ]
              .filter(Boolean)
              .join(" / ") || "—"
          }
        />
        <DetailField
          compact
          icon={<Package size={16} />}
          label="Cantidad solicitada"
          value={
            <>
              {Number(detail.requested_quantity ?? 0).toLocaleString("es-NI", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {detail.unit_measure_symbol ?? ""}
              <div className="text-xs text-slate-500 dark:text-slate-400">
                (
                {Number(detail.requested_quantity_litters ?? 0).toLocaleString("es-NI", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                L)
              </div>
            </>
          }
        />
        {detail.engine_hours != null || detail.previous_engine_hours != null ? (
          <DetailField
            compact
            icon={<Gauge size={16} />}
            label="Horas motor"
            value={
              <div className="flex flex-col gap-1">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Anterior: </span>
                  {detail.previous_engine_hours != null ? detail.previous_engine_hours + " hrs" : "—"}
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Actual: </span>
                  {detail.engine_hours != null ? detail.engine_hours + " hrs" : "—"}
                </div>
              </div>
            }
          />
        ) : detail.mileage != null || detail.previous_mileage != null ? (
          <DetailField
            compact
            icon={<Gauge size={16} />}
            label="Kilometraje"
            value={
              <div className="flex flex-col gap-1">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Anterior: </span>
                  {detail.previous_mileage != null ? detail.previous_mileage + " km" : "—"}
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Actual: </span>
                  {detail.mileage != null ? detail.mileage + " km" : "—"}
                </div>
              </div>
            }
          />
        ) : null}
        {isCorinto || detail.customer_information?.legal_name ? (
          <DetailField
            compact
            icon={<Users size={16} />}
            label="Cliente"
            value={detail.customer_information?.legal_name ?? "—"}
          />
        ) : null}
        <DetailField
          compact
          icon={<ClipboardList size={16} />}
          label="Razón de salida"
          value={selectedOutput?.reasons_inventory_removal_description ?? "—"}
        />
        <div className="flex flex-col gap-1 rounded-lg border border-slate-200 px-3 py-2 dark:border-neutral-700">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Aprobado por
          </span>
          <Avatar
            label={detail.approved_by_user_chief_name || "—"}
            description={approvedByUserEmail ?? undefined}
          />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-4 rounded-md border border-slate-200 p-3 dark:border-neutral-700 md:grid-cols-2">
        <div className="flex flex-col gap-2 md:pr-4 md:border-r md:border-slate-200 dark:md:border-neutral-700">
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            JUSTIFICACIÓN DE SOLICITUD
          </p>
          <p className="text-[13px] text-slate-700 dark:text-slate-200">
            {detail.justification ?? "Sin justificación."}
          </p>
        </div>
        <div className="flex flex-col gap-2 md:pl-4">
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            OBSERVACIONES DE APROBADO
          </p>
          <p className="text-[13px] text-slate-700 dark:text-slate-200">
            {selectedOutput?.observations ?? "Sin observaciones."}
          </p>
        </div>
      </div>

      {detail.annulled_by_user_chief_name ? (
        <ModalInfoField
          label="ANULADO POR"
          value={detail.annulled_by_user_chief_name}
        />
      ) : null}
    </div>
  );
};

export const SalidasDetailModal = function (props: SalidasDetailModalProps) {
  const {
    isOpen,
    onClose,
    isLoading,
    detailData,
    selectedOutput,
    requestType,
    onStartDispatch,
    onConfirmDispatch,
    onRejectDispatch,
    isStartingDispatch,
    isConfirmingDispatch,
    isRejectingDispatch,
  } = props;

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleGeneratePdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const blob = await pdf(
        <InventoryOutputPDF data={{ detailData, selectedOutput }} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      console.error("Error generating inventory output PDF", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const resolvedRequestType =
    detailData?.supply_request_detail
      ? "Supply"
      : detailData?.fuel_request_detail
        ? "Fuel"
        : requestType ?? selectedOutput?.request_type ?? null;

  const stocks = detailData?.inventory_stock_informations ?? [];

  const combinedRows =
    resolvedRequestType === "Supply"
      ? (detailData?.supply_request_detail?.items ?? []).map((item) => {
          const stock = stocks.find(
            (s) => s.inventory_stock_id === item.product_stock_id,
          );
          const available = stock?.available_quantity ?? null;
          const reserved = stock?.reserved_quantity ?? 0;
          const realAvailable =
            stock?.real_available_quantity ??
            (available !== null ? available + reserved : null);
          const unitLabel =
            item.unit_measure_symbol ||
            stock?.unit_measure_symbol ||
            stock?.unit_measure_name ||
            "";

          return {
            key: item.supply_request_item_id,
            insumo: item.product_stock_name ?? "Producto",
            solicitada: item.amount,
            unidad: unitLabel,
            disponible: available,
            reservado: reserved,
            disponible_real: realAvailable,
          };
        })
      : resolvedRequestType === "Fuel" && detailData?.fuel_request_detail
        ? [
            (() => {
              const fuel = detailData.fuel_request_detail!;
              const stock = stocks.find(
                (s) => s.inventory_stock_id === fuel.product_stock_id,
              );
              const available = stock?.available_quantity ?? null;
              const reserved = stock?.reserved_quantity ?? 0;
              const realAvailable =
                stock?.real_available_quantity ??
                (available !== null ? available + reserved : null);
              const unitLabel =
                fuel.unit_measure_symbol ||
                stock?.unit_measure_symbol ||
                stock?.unit_measure_name ||
                "";

              return {
                key: fuel.fuel_request_id ?? "fuel",
                insumo: fuel.product_stock_name ?? "Producto",
                solicitada: fuel.requested_quantity ?? null,
                unidad: unitLabel,
                disponible: available,
                reservado: reserved,
                disponible_real: realAvailable,
              };
            })(),
          ]
        : [];

  const hasKardexMovements =
    selectedOutput?.status === "Dispatched" &&
    Boolean(detailData?.kardex_movements?.length);

  const outputReturns = detailData?.returns ?? [];
  const hasOutputReturns = outputReturns.length > 0;

  type UsageBalanceRow = {
    id: string;
    name: string;
    unitLabel: string;
    dispatched: number;
    returned: number;
    used: number;
  };

  const stockInfoById = new Map(
    (detailData?.inventory_stock_informations ?? []).map((s) => [s.inventory_stock_id, s]),
  );

  const usageBalanceRows: UsageBalanceRow[] = (() => {
    if (resolvedRequestType === "Supply" && detailData?.supply_request_detail?.items?.length) {
      return detailData.supply_request_detail.items
        .filter((item): item is typeof item & { product_stock_id: string } =>
          Boolean(item.product_stock_id),
        )
        .map((item) => {
          const stock = stockInfoById.get(item.product_stock_id);
          const dispatched = stock?.dispatched_quantity ?? item.amount;
          const returned = stock?.returned_quantity ?? 0;
          const used = Math.max(0, stock?.used_quantity ?? dispatched - returned);
          return {
            id: item.product_stock_id,
            name: item.product_stock_name ?? "Insumo",
            unitLabel: item.unit_measure_symbol || stock?.unit_measure_symbol || "",
            dispatched,
            returned,
            used,
          };
        });
    }

    if (resolvedRequestType === "Fuel" && detailData?.fuel_request_detail) {
      const fuel = detailData.fuel_request_detail;
      const stock = detailData.inventory_stock_informations?.[0];
      const id = fuel.product_stock_id || stock?.inventory_stock_id;
      if (!id) return [];
      const dispatched = stock?.dispatched_quantity ?? fuel.requested_quantity ?? 0;
      const returned = stock?.returned_quantity ?? 0;
      const used = Math.max(0, stock?.used_quantity ?? dispatched - returned);
      return [
        {
          id,
          name: fuel.product_stock_name ?? "Combustible",
          unitLabel: fuel.unit_measure_symbol || stock?.unit_measure_symbol || "",
          dispatched,
          returned,
          used,
        },
      ];
    }

    return [];
  })();

  const showUsageBalanceSection =
    selectedOutput?.status === "Dispatched" && usageBalanceRows.length > 0;

  const usageBalanceColumns: TableColumn<UsageBalanceRow>[] = [
    {
      key: "name",
      label: "Artículo",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "unitLabel",
      label: "U/M",
      render: (row) => row.unitLabel || "—",
    },
    {
      key: "dispatched",
      label: "Cant. solicitada / despachada",
      render: (row) => `${row.dispatched} ${row.unitLabel}`.trim(),
    },
    {
      key: "returned",
      label: "Cant. devuelta",
      render: (row) => (
        <span className="font-medium text-amber-700 dark:text-amber-300">
          {row.returned} {row.unitLabel}
        </span>
      ),
    },
    {
      key: "used",
      label: "Cant. usada (saldo devolvible)",
      render: (row) => (
        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
          {row.used} {row.unitLabel}
        </span>
      ),
    },
  ];

  type KardexRow = InventoryOutputKardexMovement & { row_index: number };

  const kardexRows: KardexRow[] = (detailData?.kardex_movements ?? []).map(
    (movement, index) => ({ ...movement, row_index: index + 1 }),
  );

  const resolveKardexDocMeta = (movement: InventoryOutputKardexMovement) =>
    resolveReferenceTypeMeta(movement.reference_type) ??
    (movement.output_request_type === "Fuel"
      ? ReferenceType.BL
      : movement.output_request_type === "Supply"
        ? ReferenceType.RQ
        : null);

  const resolveKardexDocCode = (movement: InventoryOutputKardexMovement) =>
    movement.document_number ??
    movement.output_request_code ??
    movement.inventory_output_code ??
    selectedOutput?.request_code ??
    selectedOutput?.output_code;

  const kardexColumns: TableColumn<KardexRow>[] = [
    {
      key: "row_index",
      label: "N° Item",
      render: (row) => row.row_index,
    },
    {
      key: "product_code",
      label: "Código de inventario",
      render: (row) => row.product_information?.product_code ?? "—",
    },
    {
      key: "product_name",
      label: "Nombre de producto",
      render: (row) => row.product_information?.product_name ?? "—",
    },
    {
      key: "document",
      label: "Documento",
      render: (row) => {
        const docMeta = resolveKardexDocMeta(row);
        return docMeta ? (
          <Badges
            color="info"
            className={docMeta.badgeColor}
            label={docMeta.label}
          />
        ) : (
          "—"
        );
      },
    },
    {
      key: "document_number",
      label: "N° Documento",
      render: (row) => resolveKardexDocCode(row) ?? "—",
    },
    {
      key: "units",
      label: "Cantidad solicitada",
      render: (row) =>
        row.units != null
          ? `${row.units} ${row.unit_measure_information?.symbol ?? ""}`.trim()
          : "—",
    },
    {
      key: "unit_cost",
      label: "Costo",
      render: (row) =>
        row.unit_cost != null ? formatCurrency(row.unit_cost) : "—",
    },
    {
      key: "total_output",
      label: "Costo total",
      render: (row) =>
        row.total_output != null ? formatCurrency(row.total_output) : "—",
    },
  ];

  type CombinedRow = (typeof combinedRows)[number];

  const formatQtyWithUnit = (qty: number | null, unit: string) =>
    qty === null ? "—" : unit ? `${qty} ${unit}` : String(qty);

  const combinedColumns: TableColumn<CombinedRow>[] = [
    {
      key: "insumo",
      label: "Insumo",
      render: (row) => row.insumo,
    },
    {
      key: "unidad",
      label: "Unidad de medida",
      render: (row) => row.unidad || "—",
    },
    {
      key: "solicitada",
      label: "Cantidad solicitada",
      render: (row) => formatQtyWithUnit(row.solicitada, row.unidad),
    },
    {
      key: "disponible",
      label: "Disponible (sin reservas)",
      render: (row) => formatQtyWithUnit(row.disponible, row.unidad),
    },
    {
      key: "disponible_real",
      label: "Existencia real",
      render: (row) => (
        <div className="flex flex-col leading-tight">
          <span className="font-medium text-slate-900 dark:text-white">
            {formatQtyWithUnit(row.disponible_real, row.unidad)}
          </span>
          {row.reservado > 0 ? (
            <span className="text-[11px] text-amber-600 dark:text-amber-400">
              {formatQtyWithUnit(row.reservado, row.unidad)} reservado
            </span>
          ) : null}
        </div>
      ),
    },
  ];

  const statusBadgeClass = selectedOutput
    ? STATUS_BADGE_CLASS_NAME[selectedOutput.status]
    : "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700";

  const hasDispatchData =
    Boolean(detailData?.dispatched_by_user_name) ||
    Boolean(detailData?.dispatched_at);

  const statusLabel = selectedOutput
    ? labelForStatus(selectedOutput.status)
    : "—";

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detalle de salida de inventario"
      description="Consulta la información general, solicitud asociada, stock y despacho de la salida."
      variant="default"
      size="7xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {isLoading ? (
        <div className="py-8">
          <Loader title="Cargando detalle de la salida..." />
        </div>
      ) : !detailData && !selectedOutput ? (
        <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No se encontró información de la salida.
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badges
                color="info"
                className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700"
                label={selectedOutput?.output_code ?? "Salida de inventario"}
              />
              <Badges
                color="info"
                className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                label={
                  REQUEST_TYPE_LABEL[
                  selectedOutput?.request_type ?? resolvedRequestType ?? ""
                  ] ??
                  selectedOutput?.request_type ??
                  resolvedRequestType ??
                  "—"
                }
              />
              {selectedOutput?.status === "Dispatched" ||
              selectedOutput?.status === "Rejected" ? (
                <button
                  type="button"
                  onClick={() => void handleGeneratePdf()}
                  disabled={isGeneratingPdf}
                  className="inline-flex items-center justify-center rounded-md border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  title="Generar imprimible PDF"
                >
                  <FileText size={18} />
                </button>
              ) : null}
            </div>
            <Badges
              color="info"
              className={statusBadgeClass}
              label={statusLabel}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
              <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Información de Solicitud
              </h3>

              {resolvedRequestType === "Supply" ? (
                  <SupplyRequestBlock
                    detail={detailData?.supply_request_detail}
                    selectedOutput={selectedOutput}
                    requestedByUserEmail={detailData?.requested_by_user_email}
                    approvedByUserEmail={detailData?.approved_by_user_email}
                  />
                ) : resolvedRequestType === "Fuel" ? (
                  <FuelRequestBlock
                    detail={detailData?.fuel_request_detail}
                    selectedOutput={selectedOutput}
                    requestedByUserEmail={detailData?.requested_by_user_email}
                    approvedByUserEmail={detailData?.approved_by_user_email}
                  />
                ) : (
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Tipo de solicitud no disponible.
                  </span>
                )}
            </section>

            <section className="flex min-w-0 flex-col">
              {hasKardexMovements ? (
                <DataTable
                  title="Movimiento de Kardex"
                  toolbarEnd={
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
                      {kardexRows.length} movimientos
                    </span>
                  }
                  data={kardexRows}
                  columns={kardexColumns}
                />
              ) : combinedRows.length === 0 ? (
                <div className="rounded-lg border border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-neutral-600 dark:text-slate-400">
                  Sin ítems ni stock relacionado.
                </div>
              ) : (
                <DataTable
                  title="Información de artículos"
                  toolbarEnd={
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
                      {combinedRows.length} ítems
                    </span>
                  }
                  data={combinedRows}
                  columns={combinedColumns}
                />
              )}
            </section>

            {showUsageBalanceSection || hasOutputReturns ? (
              <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
                <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                  Control de salida, devoluciones y uso real
                </h3>

                {usageBalanceRows.length > 0 ? (
                  <div className="[&>div]:h-auto [&>div]:flex-none">
                    <DataTable
                      title="Despachado vs. Devuelto vs. Uso real"
                      data={usageBalanceRows}
                      columns={usageBalanceColumns}
                    />
                  </div>
                ) : null}

                {hasOutputReturns ? (
                  <div className="flex flex-col gap-2">
                    {outputReturns.map((ret) => (
                      <div
                        key={ret.inventory_return_id}
                        className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 dark:border-neutral-700"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badges
                              color="info"
                              className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
                              label={ret.code}
                            />
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                              {RETURN_REASON_LABEL[ret.reason]}
                            </span>
                          </div>
                          <Badges
                            color="info"
                            className={RETURN_STATUS_BADGE_CLASS[ret.status]}
                            label={RETURN_STATUS_LABEL[ret.status]}
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              Generado por
                            </span>
                            <Avatar
                              label={ret.requested_by_user_name || "—"}
                              description={ret.requested_by_user_email ?? undefined}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              Aprobado por
                            </span>
                            <Avatar
                              label={ret.approved_by_user_name || "Pendiente"}
                              description={ret.approved_by_user_email ?? undefined}
                            />
                          </div>
                          <DetailField
                            compact
                            icon={<Package size={16} />}
                            label="Devuelto · Fecha"
                            value={`${ret.total_returned_quantity} · ${new Date(ret.created_at).toLocaleString()}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {hasDispatchData ? (
              <section className="flex min-w-0 flex-col gap-2 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
                <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                  Despacho
                </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        DESPACHADO POR
                      </span>
                      <Avatar
                        label={detailData?.dispatched_by_user_name || "—"}
                        description={detailData?.dispatched_by_user_email ?? undefined}
                      />
                    </div>
                    <ModalInfoField
                      label="FECHA DE DESPACHO"
                      value={
                        detailData?.dispatched_at
                          ? new Date(detailData.dispatched_at).toLocaleString()
                          : "—"
                      }
                    />
                  </div>
              </section>
            ) : null}
          </div>
        <div className="flex justify-end gap-2 pt-4">
          {selectedOutput?.status === "OutputPending" ? (
            <>
              <Button
                label="Rechazar"
                onClick={() => void onRejectDispatch?.()}
                disabled={isRejectingDispatch}
                isLoading={isRejectingDispatch}
                className="rounded-md! h-10 px-4! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-400 dark:hover:border-red-500/60 hover:text-red-700 dark:hover:text-red-300 shadow-sm transition-all duration-200"
              />
              <Button
                label="Iniciar despacho"
                onClick={() => void onStartDispatch?.()}
                disabled={isStartingDispatch}
                isLoading={isStartingDispatch}
                className="rounded-md! h-11 px-6! border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-500/20 hover:border-blue-400 dark:hover:border-blue-500/60 hover:text-blue-700 dark:hover:text-blue-300 shadow-sm transition-all duration-200 text-[14px] font-semibold"
              />
            </>
          ) : selectedOutput?.status === "InProgress" ? (
            <Button
              label="Confirmar despacho"
              onClick={() => void onConfirmDispatch?.()}
              disabled={isConfirmingDispatch}
              isLoading={isConfirmingDispatch}
              className="rounded-md! h-11 px-6! border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 hover:border-emerald-400 dark:hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-300 shadow-sm transition-all duration-200 text-[14px] font-semibold"
            />
          ) : null}
        </div>
        </div>
      )}
    </Modal>
    </>
  );
};