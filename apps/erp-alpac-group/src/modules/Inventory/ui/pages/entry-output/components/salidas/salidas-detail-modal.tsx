import { Fragment, useEffect, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import {
  Alert,
  Avatar,
  Badges,
  Button,
  DataTable,
  Modal,
  ScrollArea,
  SectionHeader,
  type TableColumn,
} from "@alpac/design-system";
import { ImageUploader } from "@app/shared/components/image-uploader/image-uploader";
import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import {
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  History,
  ImageIcon,
  Package,
  Truck,
  UserIcon,
  Users,
  Warehouse,
} from "lucide-react";

import { Loader } from "@app/shared/components/loaders/loader";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatDateTime } from "../entradas/components/entradas-detail-modal/entradas-detail-modal.utils";
import { InventoryOutputsStatus } from "@app/core/enums/inventory-output-status.enum";
import { ReasonUse as ReasonUseValues } from "@app/core/enums/reason-use.enum";

import { InventoryOutputPDF } from "./reports/inventory-output-pdf/inventory-output-pdf";
import {
  RETURN_REASON_LABEL,
  RETURN_STATUS_BADGE_CLASS,
  RETURN_STATUS_LABEL,
} from "../returns/returns.constants";
import type { SalidasDetailModalProps } from "./salidas-detail-modal.types";

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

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

const labelForStatus = (status?: string | null) => {
  if (!status) return "—";
  const value = InventoryOutputsStatus[status as keyof typeof InventoryOutputsStatus];
  return value?.label ?? status;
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

  const { branchCode } = useUserStore();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [evidenceImages, setEvidenceImages] = useState<ImageOutput[]>([]);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [isEvidenceUploadModalOpen, setIsEvidenceUploadModalOpen] = useState(false);
  const [isEvidenceGalleryOpen, setIsEvidenceGalleryOpen] = useState(false);
  const [isReturnsHistoryOpen, setIsReturnsHistoryOpen] = useState(false);

  const isMutating = Boolean(
    isStartingDispatch || isConfirmingDispatch || isRejectingDispatch || isGeneratingPdf,
  );

  useEffect(() => {
    if (!isOpen) {
      setEvidenceImages([]);
      setEvidenceError(null);
      setIsEvidenceUploadModalOpen(false);
      setIsEvidenceGalleryOpen(false);
      setIsReturnsHistoryOpen(false);
    }
  }, [isOpen, selectedOutput?.inventory_output_id]);

  useEffect(() => {
    if (selectedOutput?.status !== "InProgress") {
      setIsEvidenceUploadModalOpen(false);
      setEvidenceImages([]);
      setEvidenceError(null);
    }
  }, [selectedOutput?.status]);

  useEffect(() => {
    if (!isOpen || isLoading || isMutating || isEvidenceGalleryOpen || isReturnsHistoryOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.shiftKey) return;
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        if (isEvidenceUploadModalOpen) {
          event.preventDefault();
          if (evidenceImages.length === 0) {
            setEvidenceError("Adjunte al menos una fotografía como evidencia de la entrega.");
            return;
          }
          void onConfirmDispatch?.(evidenceImages.map((img) => img.base64));
          return;
        }

        if (selectedOutput?.status === "OutputPending" && onStartDispatch) {
          event.preventDefault();
          void onStartDispatch();
        } else if (selectedOutput?.status === "InProgress") {
          event.preventDefault();
          setIsEvidenceUploadModalOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    isLoading,
    isMutating,
    isEvidenceGalleryOpen,
    isReturnsHistoryOpen,
    isEvidenceUploadModalOpen,
    selectedOutput?.status,
    onStartDispatch,
    onConfirmDispatch,
    evidenceImages,
  ]);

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

  const supplyDetail = detailData?.supply_request_detail;
  const fuelDetail = detailData?.fuel_request_detail;
  const isCorinto = (branchCode ?? "").toUpperCase().includes("ALP-CTO");

  const requestCode =
    resolvedRequestType === "Supply"
      ? supplyDetail?.supply_request_code
      : resolvedRequestType === "Fuel"
        ? fuelDetail?.fuel_request_code
        : selectedOutput?.request_code;

  const operationalOrderCode =
    supplyDetail?.operational_order_information?.po_code ?? supplyDetail?.po_code;

  const reasonUseLabel = supplyDetail?.reason_use
    ? (ReasonUseValues[supplyDetail.reason_use as keyof typeof ReasonUseValues]?.label ??
       supplyDetail.reason_use)
    : null;

  const requestedByName =
    supplyDetail?.requested_by_user_name ??
    fuelDetail?.requested_by_user_name ??
    "";
  const requestedByPicture =
    detailData?.requested_by_user_picture_url?.trim() || undefined;
  const requestDateRaw = supplyDetail?.created_at ?? fuelDetail?.created_at;
  const requestDateLabel = requestDateRaw
    ? formatDateTime(requestDateRaw)
    : "";

  const approvedByName =
    supplyDetail?.approved_by_user_chief_name ??
    fuelDetail?.approved_by_user_chief_name ??
    "";
  const approvedByPicture =
    detailData?.approved_by_user_picture_url?.trim() || undefined;
  const approvedAtLabel = detailData?.approved_at
    ? formatDateTime(detailData.approved_at)
    : "";

  const dispatchedByName = detailData?.dispatched_by_user_name?.trim() || "";
  const dispatchedByPicture =
    detailData?.dispatched_by_user_picture_url?.trim() || undefined;
  const dispatchedAtLabel = detailData?.dispatched_at
    ? formatDateTime(detailData.dispatched_at)
    : "";

  const annulledByName = fuelDetail?.annulled_by_user_chief_name?.trim() || "";

  const workAreaName =
    selectedOutput?.work_area_name ??
    supplyDetail?.work_area_name ??
    fuelDetail?.work_area_information?.work_area_name ??
    "—";
  const warehouseCode =
    supplyDetail?.warehouse_information?.code ??
    supplyDetail?.warehouse_code ??
    fuelDetail?.warehouse_information?.code ??
    "—";
  const costCenterName =
    selectedOutput?.cost_center_name ??
    fuelDetail?.cost_center_information?.cost_center_name ??
    fuelDetail?.cost_center_information?.cost_center_code ??
    "—";
  const reasonDescription =
    selectedOutput?.reasons_inventory_removal_description ?? "—";

  const equipmentDisplay =
    resolvedRequestType === "Supply"
      ? [
          supplyDetail?.equipment_information?.code,
          supplyDetail?.equipment_information?.brand,
          supplyDetail?.equipment_information?.model,
        ]
          .filter(Boolean)
          .join(" - ")
      : [
          fuelDetail?.equipment_information?.code ?? fuelDetail?.machinery_code,
          fuelDetail?.equipment_information?.brand ?? fuelDetail?.machinery_brand,
          fuelDetail?.equipment_information?.model ?? fuelDetail?.machinery_model,
        ]
          .filter(Boolean)
          .join(" - ");

  const customerName =
    supplyDetail?.customer_information?.legal_name ??
    fuelDetail?.customer_information?.legal_name ??
    "";

  const justificationText =
    supplyDetail?.justification ?? fuelDetail?.justification ?? "";
  const observationsText = detailData?.observations ?? selectedOutput?.observations ?? "";

  const stocks = detailData?.inventory_stock_informations ?? [];

  const combinedRows =
    resolvedRequestType === "Supply"
      ? (supplyDetail?.items ?? []).map((item) => {
          const stock = stocks.find(
            (s) => s.inventory_stock_id === item.product_stock_id,
          );
          const available = stock?.available_quantity ?? null;
          const reserved = stock?.reserved_quantity ?? 0;
          const realAvailable =
            stock?.real_available_quantity ??
            (available !== null ? available + reserved : null);
          const unitLabel =
            stock?.unit_measure_name ||
            item.unit_measure_symbol ||
            stock?.unit_measure_symbol ||
            "";

          return {
            key: item.supply_request_item_id,
            productCode: stock?.product_code ?? null,
            insumo: item.product_stock_name ?? "Producto",
            solicitada: item.amount,
            unidad: unitLabel,
            disponible: available,
            reservado: reserved,
            disponible_real: realAvailable,
          };
        })
      : resolvedRequestType === "Fuel" && fuelDetail
        ? [
            (() => {
              const stock = stocks.find(
                (s) => s.inventory_stock_id === fuelDetail.product_stock_id,
              );
              const available = stock?.available_quantity ?? null;
              const reserved = stock?.reserved_quantity ?? 0;
              const realAvailable =
                stock?.real_available_quantity ??
                (available !== null ? available + reserved : null);
              const unitLabel =
                stock?.unit_measure_name ||
                fuelDetail.unit_measure_symbol ||
                stock?.unit_measure_symbol ||
                "";

              return {
                key: fuelDetail.fuel_request_id ?? "fuel",
                productCode: stock?.product_code ?? null,
                insumo: fuelDetail.product_stock_name ?? "Producto",
                solicitada: fuelDetail.requested_quantity ?? null,
                unidad: unitLabel,
                disponible: available,
                reservado: reserved,
                disponible_real: realAvailable,
              };
            })(),
          ]
        : [];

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
    if (resolvedRequestType === "Supply" && supplyDetail?.items?.length) {
      return supplyDetail.items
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
            unitLabel:
              stock?.unit_measure_name ||
              item.unit_measure_symbol ||
              stock?.unit_measure_symbol ||
              "",
            dispatched,
            returned,
            used,
          };
        });
    }

    if (resolvedRequestType === "Fuel" && fuelDetail) {
      const stock = detailData?.inventory_stock_informations?.[0];
      const id = fuelDetail.product_stock_id || stock?.inventory_stock_id;
      if (!id) return [];
      const dispatched = stock?.dispatched_quantity ?? fuelDetail.requested_quantity ?? 0;
      const returned = stock?.returned_quantity ?? 0;
      const used = Math.max(0, stock?.used_quantity ?? dispatched - returned);
      return [
        {
          id,
          name: fuelDetail.product_stock_name ?? "Combustible",
          unitLabel:
            stock?.unit_measure_name ||
            fuelDetail.unit_measure_symbol ||
            stock?.unit_measure_symbol ||
            "",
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
      key: "dispatched",
      label: "Cant. despachada",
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

  type OutputReturnRow = (typeof outputReturns)[number];

  const returnsHistoryColumns: TableColumn<OutputReturnRow>[] = [
    {
      key: "code",
      label: "Código",
      render: (ret) => (
        <Badges
          color="info"
          className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono! whitespace-nowrap"
          label={ret.code}
        />
      ),
    },
    {
      key: "reason",
      label: "Motivo",
      render: (ret) => <span>{RETURN_REASON_LABEL[ret.reason]}</span>,
    },
    {
      key: "status",
      label: "Estado",
      render: (ret) => (
        <Badges
          color="info"
          className={`${RETURN_STATUS_BADGE_CLASS[ret.status]} whitespace-nowrap`}
          label={RETURN_STATUS_LABEL[ret.status]}
        />
      ),
    },
    {
      key: "requested_by_user_name",
      label: "Generado por",
      render: (ret) =>
        ret.requested_by_user_name ? (
          <div className="flex items-center gap-2.5">
            <Avatar
              hasLabel={false}
              label={ret.requested_by_user_name}
              pictureUrl={ret.requested_by_user_picture_url ?? undefined}
            />
            <span className="font-medium text-slate-800 dark:text-slate-100">
              {ret.requested_by_user_name}
            </span>
          </div>
        ) : (
          "—"
        ),
    },
    {
      key: "approved_by_user_name",
      label: "Aprobado / Rechazado por",
      render: (ret) =>
        ret.approved_by_user_name ? (
          <div className="flex items-center gap-2.5">
            <Avatar
              hasLabel={false}
              label={ret.approved_by_user_name}
              pictureUrl={ret.approved_by_user_picture_url ?? undefined}
            />
            <div className="flex flex-col leading-tight">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                {ret.approved_by_user_name}
              </span>
              {ret.approved_at ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {ret.status === "Rejected" ? "Rechazada" : "Aprobada"}:{" "}
                  {formatDateTime(ret.approved_at)}
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">Pendiente</span>
        ),
    },
    {
      key: "total_returned_quantity",
      label: "Cant. devuelta",
      render: (ret) => {
        const unit = ret.unit_measure_name || ret.unit_measure_symbol || "";
        return (
          <span className="font-semibold tabular-nums text-blue-700 dark:text-blue-300">
            {unit ? `${ret.total_returned_quantity} ${unit}` : ret.total_returned_quantity}
          </span>
        );
      },
    },
    {
      key: "created_at",
      label: "Fecha",
      render: (ret) => (
        <span className="whitespace-nowrap">{formatDateTime(ret.created_at)}</span>
      ),
    },
  ];

  type CombinedRow = (typeof combinedRows)[number];

  const formatQtyWithUnit = (qty: number | null, unit: string) =>
    qty === null ? "—" : unit ? `${qty} ${unit}` : String(qty);

  const combinedColumns: TableColumn<CombinedRow>[] = [
    {
      key: "productCode",
      label: "Código de producto",
      render: (row) =>
        row.productCode ? (
          <Badges
            color="info"
            className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono!"
            label={row.productCode}
          />
        ) : (
          "—"
        ),
    },
    {
      key: "insumo",
      label: "Insumo",
      render: (row) => (
        <span className="font-medium text-slate-800 dark:text-slate-100">
          {row.insumo}
        </span>
      ),
    },
    {
      key: "solicitada",
      label: "Cantidad solicitada",
      render: (row) => (
        <span className="font-medium tabular-nums">
          {formatQtyWithUnit(row.solicitada, row.unidad)}
        </span>
      ),
    },
    {
      key: "disponible",
      label: "Disponible (sin reservas)",
      render: (row) => (
        <span className="tabular-nums">
          {formatQtyWithUnit(row.disponible, row.unidad)}
        </span>
      ),
    },
    {
      key: "reservado",
      label: "Reservado",
      render: (row) => (
        <span
          className={`tabular-nums font-medium ${
            row.reservado > 0
              ? "text-amber-600 dark:text-amber-400"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {formatQtyWithUnit(row.reservado, row.unidad)}
        </span>
      ),
    },
    {
      key: "disponible_real",
      label: "Existencia real",
      render: (row) => (
        <span className="font-medium tabular-nums text-slate-900 dark:text-white">
          {formatQtyWithUnit(row.disponible_real, row.unidad)}
        </span>
      ),
    },
  ];

  const statusBadgeClass = selectedOutput
    ? STATUS_BADGE_CLASS_NAME[selectedOutput.status]
    : "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700";

  const hasDispatchData =
    Boolean(detailData?.dispatched_by_user_name) ||
    Boolean(detailData?.dispatched_at);

  const statusLabel = selectedOutput ? labelForStatus(selectedOutput.status) : "—";
  const requestTypeLabel =
    REQUEST_TYPE_LABEL[selectedOutput?.request_type ?? resolvedRequestType ?? ""] ??
    selectedOutput?.request_type ??
    resolvedRequestType ??
    "—";

  const canGeneratePdf =
    selectedOutput?.status === "Dispatched" || selectedOutput?.status === "Rejected";

  const savedEvidenceImages = (detailData?.evidence_images ?? []).filter((img) =>
    Boolean(img.image_url),
  );

  const handleOpenEvidenceUpload = () => {
    setEvidenceError(null);
    setIsEvidenceUploadModalOpen(true);
  };

  const handleConfirmEvidenceSubmit = () => {
    if (evidenceImages.length === 0) {
      setEvidenceError("Adjunte al menos una fotografía como evidencia de la entrega.");
      return;
    }
    setEvidenceError(null);
    void onConfirmDispatch?.(evidenceImages.map((img) => img.base64));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="7xl"
      panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
      contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <ScrollArea contentClassName="pb-4">
        <div className="flex flex-col gap-5" aria-busy={isLoading}>
          <div className="pr-10">
            <SectionHeader
              title={
                selectedOutput?.output_code
                  ? `Salida: ${selectedOutput.output_code.toUpperCase()}`
                  : "Detalle de salida de inventario"
              }
              subtitle="Consulta la información general, solicitud de origen, stock disponible y despacho de la salida."
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Estado:</span>
                <Badges
                  color="info"
                  className={`${statusBadgeClass} whitespace-nowrap`}
                  label={statusLabel}
                />
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Tipo:</span>
                <Badges
                  color="info"
                  className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 whitespace-nowrap"
                  label={requestTypeLabel}
                />
              </span>

              {requestCode ? (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span>Solicitud:</span>
                  <Badges
                    color="info"
                    className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 whitespace-nowrap"
                    label={requestCode.toUpperCase()}
                  />
                </span>
              ) : null}

              {operationalOrderCode ? (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span>Orden operativa:</span>
                  <Badges
                    color="info"
                    className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap"
                    label={operationalOrderCode}
                  />
                </span>
              ) : null}

              {reasonUseLabel ? (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span>Uso:</span>
                  <Badges
                    color="info"
                    className="bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800 whitespace-nowrap"
                    label={reasonUseLabel}
                  />
                </span>
              ) : null}
            </SectionHeader>
          </div>

          {isLoading ? (
            <div className="py-8">
              <Loader title="Cargando detalle de la salida..." />
            </div>
          ) : !detailData && !selectedOutput ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-neutral-700 dark:text-slate-400">
              No se encontró información de la salida.
            </div>
          ) : (
            <Fragment>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionHeader
                    title="Información general"
                    subtitle="Datos del almacén, área, centro de costo, razón de salida y observaciones."
                  />

                  {savedEvidenceImages.length > 0 ? (
                    <Button
                      type="button"
                      size="giant"
                      icon={<ImageIcon size={16} />}
                      label={`Ver evidencias (${savedEvidenceImages.length})`}
                      onClick={() => setIsEvidenceGalleryOpen(true)}
                      className="h-10! shrink-0 rounded-md! border! border-slate-300! bg-white! px-4! text-[14px]! text-slate-700! hover:bg-slate-50! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
                    />
                  ) : null}
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                  <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <DetailField
                      label="Área y centro de costo"
                      value={workAreaName}
                      description={costCenterName}
                      icon={<Building2 size={18} className={ICON_CLASS} aria-hidden />}
                    />

                    <DetailField
                      label="Almacén"
                      value={warehouseCode}
                      icon={<Warehouse size={18} className={ICON_CLASS} aria-hidden />}
                    />

                    <DetailField
                      label="Razón de salida"
                      value={reasonDescription}
                      icon={<ClipboardList size={18} className={ICON_CLASS} aria-hidden />}
                    />

                    {equipmentDisplay ? (
                      <DetailField
                        label="Activo fijo"
                        value={equipmentDisplay}
                        icon={<Truck size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : null}

                    {isCorinto || customerName ? (
                      <DetailField
                        label="Cliente"
                        value={customerName || "—"}
                        icon={<Users size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : null}

                    {supplyDetail?.duca_or_transport_order ? (
                      <DetailField
                        label="DUCA / Orden de transporte"
                        value={supplyDetail.duca_or_transport_order}
                        icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : null}

                    {resolvedRequestType === "Fuel" && fuelDetail ? (
                      <DetailField
                        label="Cantidad solicitada"
                        value={`${Number(fuelDetail.requested_quantity ?? 0).toLocaleString("es-NI", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} ${fuelDetail.unit_measure_symbol ?? ""}`.trim()}
                        description={
                          fuelDetail.requested_quantity_litters != null
                            ? `${Number(fuelDetail.requested_quantity_litters).toLocaleString("es-NI", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })} L`
                            : undefined
                        }
                        icon={<Package size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : null}

                    {fuelDetail?.engine_hours != null || fuelDetail?.previous_engine_hours != null ? (
                      <DetailField
                        label="Horas motor"
                        value={
                          fuelDetail.engine_hours != null
                            ? `Actual: ${fuelDetail.engine_hours} hrs`
                            : "—"
                        }
                        description={
                          fuelDetail.previous_engine_hours != null
                            ? `Anterior: ${fuelDetail.previous_engine_hours} hrs`
                            : undefined
                        }
                        icon={<Gauge size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : fuelDetail?.mileage != null || fuelDetail?.previous_mileage != null ? (
                      <DetailField
                        label="Kilometraje"
                        value={
                          fuelDetail.mileage != null
                            ? `Actual: ${fuelDetail.mileage} km`
                            : "—"
                        }
                        description={
                          fuelDetail.previous_mileage != null
                            ? `Anterior: ${fuelDetail.previous_mileage} km`
                            : undefined
                        }
                        icon={<Gauge size={18} className={ICON_CLASS} aria-hidden />}
                      />
                    ) : null}

                    {hasDispatchData ? (
                      <DetailField
                        label="Despachado por"
                        value={dispatchedByName || "—"}
                        description={
                          dispatchedAtLabel
                            ? `Despachada: ${dispatchedAtLabel}`
                            : undefined
                        }
                        avatar={
                          dispatchedByName
                            ? {
                                label: dispatchedByName,
                                pictureUrl: dispatchedByPicture,
                              }
                            : undefined
                        }
                        icon={
                          dispatchedByName ? undefined : (
                            <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                          )
                        }
                      />
                    ) : null}

                    <DetailField
                      label="Justificación de solicitud"
                      value={
                        justificationText ? (
                          <span className="whitespace-pre-line">{justificationText}</span>
                        ) : (
                          "Sin justificación."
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
                  title={
                    resolvedRequestType === "Fuel"
                      ? "Información de la boleta de combustible"
                      : "Información de la requisición de insumos"
                  }
                  subtitle="Responsables y observaciones de aprobación de la solicitud de origen."
                />

                <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                  <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailField
                      label="Solicitado por"
                      value={requestedByName || "—"}
                      description={
                        requestDateLabel ? `Solicitada: ${requestDateLabel}` : undefined
                      }
                      avatar={
                        requestedByName
                          ? {
                              label: requestedByName,
                              pictureUrl: requestedByPicture,
                            }
                          : undefined
                      }
                      icon={
                        requestedByName ? undefined : (
                          <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                        )
                      }
                    />

                    <DetailField
                      label="Aprobado por (Jefe)"
                      value={approvedByName || "—"}
                      description={
                        approvedAtLabel ? `Aprobada: ${approvedAtLabel}` : undefined
                      }
                      avatar={
                        approvedByName
                          ? {
                              label: approvedByName,
                              pictureUrl: approvedByPicture,
                            }
                          : undefined
                      }
                      icon={
                        approvedByName ? undefined : (
                          <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                        )
                      }
                    />

                    <DetailField
                      label="Despachado por (Inventario)"
                      value={dispatchedByName || "Pendiente de despacho"}
                      description={
                        dispatchedAtLabel ? `Despachada: ${dispatchedAtLabel}` : undefined
                      }
                      avatar={
                        dispatchedByName
                          ? {
                              label: dispatchedByName,
                              pictureUrl: dispatchedByPicture,
                            }
                          : undefined
                      }
                      icon={
                        dispatchedByName ? undefined : (
                          <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                        )
                      }
                    />

                    {annulledByName ? (
                      <DetailField
                        label="Anulado por"
                        value={annulledByName}
                        avatar={{ label: annulledByName }}
                      />
                    ) : null}

                    {observationsText ? (
                      <DetailField
                        label="Observaciones de aprobación"
                        value={
                          <span className="whitespace-pre-line">{observationsText}</span>
                        }
                        icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                        containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              <section className="flex min-w-0 flex-col [&>div]:h-auto [&>div]:flex-none">
                {combinedRows.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-neutral-600 dark:text-slate-400">
                    Sin ítems ni stock relacionado.
                  </div>
                ) : (
                  <DataTable
                    title="Información de insumos"
                    maxHeight="none"
                    toolbarEnd={
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
                        {combinedRows.length}{" "}
                        {combinedRows.length === 1 ? "insumo" : "insumos"}
                      </span>
                    }
                    data={combinedRows}
                    columns={combinedColumns}
                  />
                )}
              </section>

              {showUsageBalanceSection || hasOutputReturns ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <SectionHeader
                      title="Control de salida, devoluciones y uso real"
                      subtitle="Detalle de cantidades despachadas, devueltas y saldo utilizado."
                    />

                    {hasOutputReturns ? (
                      <Button
                        type="button"
                        size="giant"
                        icon={<History size={16} />}
                        label={`Ver historial de devoluciones (${outputReturns.length})`}
                        onClick={() => setIsReturnsHistoryOpen(true)}
                        className="h-10! shrink-0 rounded-md! border! border-slate-300! bg-white! px-4! text-[14px]! text-slate-700! hover:bg-slate-50! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
                      />
                    ) : null}
                  </div>

                  {usageBalanceRows.length > 0 ? (
                    <div className="[&>div]:h-auto [&>div]:flex-none">
                      <DataTable
                        title="Despachado vs. Devuelto vs. Uso real"
                        maxHeight="none"
                        data={usageBalanceRows}
                        columns={usageBalanceColumns}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Fragment>
          )}
        </div>
      </ScrollArea>

      <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
        <Button
          type="button"
          size="giant"
          label="Cerrar"
          onClick={onClose}
          disabled={isMutating}
          className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
        />

        {canGeneratePdf ? (
          <Button
            type="button"
            size="giant"
            label="Generar documento de salida"
            icon={<FileText size={16} />}
            onClick={() => void handleGeneratePdf()}
            isLoading={isGeneratingPdf}
            disabled={isLoading || isGeneratingPdf}
            className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
          />
        ) : null}

        {selectedOutput?.status === "OutputPending" ? (
          <Button
            type="button"
            size="giant"
            label="Iniciar despacho · Ctrl+Enter"
            onClick={() => void onStartDispatch?.()}
            disabled={isLoading || isMutating}
            isLoading={isStartingDispatch}
            className="h-11! w-full! rounded-md! bg-alpac-primary-500! px-6! text-[15px]! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
          />
        ) : selectedOutput?.status === "InProgress" ? (
          <>
            <Button
              type="button"
              size="giant"
              label="Rechazar"
              onClick={() => void onRejectDispatch?.()}
              disabled={isLoading || isMutating}
              isLoading={isRejectingDispatch}
              className="h-11! w-full! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:border-red-300! hover:bg-red-100! sm:w-auto! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
            />
            <Button
              type="button"
              size="giant"
              label="Confirmar despacho · Ctrl+Enter"
              onClick={handleOpenEvidenceUpload}
              disabled={isLoading || isMutating}
              isLoading={isConfirmingDispatch}
              className="h-11! w-full! rounded-md! bg-emerald-600! px-6! text-[15px]! text-white! hover:bg-emerald-700! sm:w-auto!"
            />
          </>
        ) : null}
      </footer>

      <Modal
        isOpen={isEvidenceUploadModalOpen}
        onClose={() => {
          if (!isConfirmingDispatch) setIsEvidenceUploadModalOpen(false);
        }}
        variant="default"
        size="2xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="shrink-0 pr-10 pb-3">
          <SectionHeader
            title="Evidencia fotográfica de entrega"
            subtitle="Adjunte la fotografía que respalda la entrega física de los insumos."
          />
        </div>

        <ScrollArea contentClassName="pb-4">
          <div className="flex flex-col gap-4">
            <Alert
              type="warning"
              title="Evidencia obligatoria para finalizar el despacho"
              message="Antes de confirmar la entrega de los insumos, debe adjuntar al menos una fotografía como comprobante de que se está realizando la entrega."
            />

            <ImageUploader
              label="Fotografías de la entrega"
              description="Formatos permitidos: JPG, PNG, WEBP (máximo 10 imágenes)."
              value={evidenceImages}
              onChange={(nextImages) => {
                setEvidenceImages(nextImages);
                if (nextImages.length > 0) setEvidenceError(null);
              }}
              error={evidenceError}
              maxFiles={10}
              minFiles={1}
              isRequired
              maxSizeMB={5}
            />
          </div>
        </ScrollArea>

        <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cancelar"
            onClick={() => setIsEvidenceUploadModalOpen(false)}
            disabled={Boolean(isConfirmingDispatch)}
            className="h-11! w-full! rounded-md! bg-slate-500! px-6! text-[15px]! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
          />

          <Button
            type="button"
            size="giant"
            label="Confirmar entrega · Ctrl+Enter"
            onClick={handleConfirmEvidenceSubmit}
            isLoading={isConfirmingDispatch}
            disabled={Boolean(isConfirmingDispatch) || evidenceImages.length === 0}
            className="h-11! w-full! rounded-md! bg-emerald-600! px-6! text-[15px]! text-white! hover:bg-emerald-700! sm:w-auto!"
          />
        </footer>
      </Modal>

      <Modal
        isOpen={isEvidenceGalleryOpen}
        onClose={() => setIsEvidenceGalleryOpen(false)}
        title="Evidencias de entrega"
        description={`${savedEvidenceImages.length} ${savedEvidenceImages.length === 1 ? "imagen adjunta" : "imágenes adjuntas"}`}
        size="4xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ScrollArea contentClassName="pb-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {savedEvidenceImages.map((image, index) => (
              <a
                key={image.image_id || index}
                href={image.image_url ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-alpac-primary-400 dark:border-neutral-700 dark:bg-neutral-900"
              >
                <img
                  src={image.image_url ?? ""}
                  alt={`Evidencia de entrega ${index + 1}`}
                  className="h-64 w-full object-cover transition duration-200 group-hover:scale-[1.02]"
                />
              </a>
            ))}
          </div>
        </ScrollArea>
      </Modal>

      <Modal
        isOpen={isReturnsHistoryOpen}
        onClose={() => setIsReturnsHistoryOpen(false)}
        title="Historial de solicitudes de devolución"
        description={`${outputReturns.length} ${outputReturns.length === 1 ? "solicitud registrada" : "solicitudes registradas"}`}
        size="5xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ScrollArea
          className="min-h-0 flex-1"
          contentClassName="max-h-[calc(100dvh-10rem)] pb-4"
        >
          <div className="min-w-0 [&>div]:h-auto [&>div]:flex-none">
            <DataTable
              title="Solicitudes de devolución"
              maxHeight="none"
              data={outputReturns}
              columns={returnsHistoryColumns}
            />
          </div>
        </ScrollArea>
      </Modal>
    </Modal>
  );
};
