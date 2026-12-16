import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Badges,
  Button,
  DataTable,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  SectionHeader,
  Textarea,
  type TableColumn,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { ImageUploader } from "@app/shared/components/image-uploader/image-uploader";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import {
  buttonActionClass,
  buttonCancelClass,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/utils/style.exit-modal";
import { InventoryReturnsServices } from "@app/modules/Inventory/infrastructure/services/inventory-returns-services";
import {
  MAX_RETURN_EVIDENCE_IMAGES,
  RETURN_REASON_OPTIONS,
} from "./returns.constants";

import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import type { InventoryReturnReason } from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";
import type {
  InventoryOutputDetailDto,
  InventoryOutputDto,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-outputs.response";
import type { SupplyRequestDetailDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/supply-requests/supply-requests.response";
import type { FuelRequestDetailDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/fuel-requests/fuel-requests.response";

const inventoryReturnsServices = new InventoryReturnsServices(warehouseHttpHandler);

interface ReturnableItemRow {
  productStockId: string;
  productName: string;
  unitLabel: string;
  dispatchedQuantity: number;
  alreadyReturnedQuantity: number;
  remainingReturnableQuantity: number;
  returnedQuantity: string;
  conditionNotes: string;
}

export interface CreateReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoadingDetail?: boolean;
  selectedOutput?: InventoryOutputDto | null;
  detailData?: InventoryOutputDetailDto | null;
  supplyRequestDetail?: SupplyRequestDetailDto | null;
  fuelRequestDetail?: FuelRequestDetailDto | null;
  onSuccess?: (message: string) => void;
  onError?: (error: unknown) => void;
}

interface CreateReturnFormProps {
  initialRows: ReturnableItemRow[];
  inventoryOutputId: string;
  outputCode?: string | null;
  requestCode?: string | null;
  onClose: () => void;
  onSuccess?: (message: string) => void;
  onError?: (error: unknown) => void;
}

const CreateReturnForm = function ({
  initialRows,
  inventoryOutputId,
  outputCode,
  requestCode,
  onClose,
  onSuccess,
  onError,
}: CreateReturnFormProps) {
  const { companyId, moduleCode } = useUserStore();
  const queryClient = useQueryClient();

  const [reason, setReason] = useState<InventoryReturnReason>("MaterialSurplus");
  const [observations, setObservations] = useState("");
  const [evidenceImages, setEvidenceImages] = useState<ImageOutput[]>([]);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [rows, setRows] = useState<ReturnableItemRow[]>(initialRows);
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasReturnableBalance = rows.some((row) => row.remainingReturnableQuantity > 0);

  const createMutation = useMutation({
    mutationFn: () => {
      if (!inventoryOutputId) {
        throw new Error("No se encontró la salida de inventario asociada.");
      }

      const selectedItems = rows
        .map((row) => ({
          product_stock_id: row.productStockId,
          returned_quantity: Number(row.returnedQuantity),
          condition_notes: row.conditionNotes.trim() || undefined,
        }))
        .filter((item) => Number.isFinite(item.returned_quantity) && item.returned_quantity > 0);

      return inventoryReturnsServices.CreateInventoryReturn({
        company_id: companyId,
        module_code: moduleCode,
        inventory_output_id: inventoryOutputId,
        reason,
        observations: observations.trim() || undefined,
        items: selectedItems,
        evidence_images_base64: evidenceImages.map((image) => image.base64),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["inventory-returns"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-output-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-outputs"] }),
        queryClient.invalidateQueries({ queryKey: ["supply-request-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["supply-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["fuel-request-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["fuel-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-stocks-items"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-stocks"] }),
      ]);
      onSuccess?.("Solicitud de devolución registrada correctamente.");
      onClose();
    },
    onError: (err) => {
      onError?.(err);
    },
  });

  const handleSubmit = useCallback(() => {
    const validItems = rows.filter((row) => {
      const qty = Number(row.returnedQuantity);
      return Number.isFinite(qty) && qty > 0;
    });

    if (validItems.length === 0) {
      setValidationError("Ingresa una cantidad mayor a 0 en al menos un producto.");
      return;
    }

    const tooManyDecimals = validItems.find(
      (row) => !/^\d+(?:[.,]\d{1,3})?$/.test(String(row.returnedQuantity).trim()),
    );
    if (tooManyDecimals) {
      setValidationError(
        `La cantidad de "${tooManyDecimals.productName}" admite máximo 3 decimales.`,
      );
      return;
    }

    const exceeded = validItems.find(
      (row) => Number(row.returnedQuantity) > row.remainingReturnableQuantity,
    );
    if (exceeded) {
      setValidationError(
        `La cantidad de "${exceeded.productName}" no puede exceder el saldo devolvible (${exceeded.remainingReturnableQuantity} ${exceeded.unitLabel}).`,
      );
      return;
    }

    if (evidenceImages.length === 0) {
      const msg = "Debe adjuntar al menos una imagen de evidencia fotográfica.";
      setEvidenceError(msg);
      setValidationError(msg);
      return;
    }

    setEvidenceError(null);
    setValidationError(null);
    createMutation.mutate();
  }, [createMutation, evidenceImages.length, rows]);

  useEffect(() => {
    if (createMutation.isPending || !hasReturnableBalance) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.shiftKey) return;
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [createMutation.isPending, handleSubmit, hasReturnableBalance]);

  const itemColumns: TableColumn<ReturnableItemRow>[] = [
    {
      key: "productName",
      label: "Producto",
      render: (row) => (
        <span className="font-medium text-slate-800 dark:text-slate-100">
          {row.productName}
        </span>
      ),
    },
    {
      key: "dispatchedQuantity",
      label: "Solicitado / Despachado",
      render: (row) => (
        <span className="text-slate-600 dark:text-slate-300">
          {row.dispatchedQuantity} {row.unitLabel}
        </span>
      ),
    },
    {
      key: "alreadyReturnedQuantity",
      label: "Devuelto",
      render: (row) => (
        <span className="font-medium text-amber-700 dark:text-amber-300">
          {row.alreadyReturnedQuantity} {row.unitLabel}
        </span>
      ),
    },
    {
      key: "remainingReturnableQuantity",
      label: "Disponible para devolver",
      render: (row) => (
        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
          {row.remainingReturnableQuantity} {row.unitLabel}
        </span>
      ),
    },
    {
      key: "returnedQuantity",
      label: "Cant. a devolver",
      render: (row) => {
        const numericVal = Number(row.returnedQuantity);
        const isOverLimit =
          Number.isFinite(numericVal) && numericVal > row.remainingReturnableQuantity;

        return (
          <div className="flex w-32 flex-col gap-1">
            <InputText
              type="number"
              min={0}
              max={row.remainingReturnableQuantity}
              step="any"
              disabled={row.remainingReturnableQuantity <= 0}
              value={row.returnedQuantity}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "") {
                  setRows((prev) =>
                    prev.map((item) =>
                      item.productStockId === row.productStockId
                        ? { ...item, returnedQuantity: "" }
                        : item,
                    ),
                  );
                  return;
                }
                const parsed = Number(raw);
                const clamped =
                  Number.isFinite(parsed) && parsed > row.remainingReturnableQuantity
                    ? String(row.remainingReturnableQuantity)
                    : Number.isFinite(parsed) && parsed < 0
                      ? "0"
                      : raw;
                setRows((prev) =>
                  prev.map((item) =>
                    item.productStockId === row.productStockId
                      ? { ...item, returnedQuantity: clamped }
                      : item,
                  ),
                );
              }}
              className={inputClassName}
            />
            {isOverLimit ? (
              <span className="text-[11px] text-red-600 dark:text-red-400">
                Máx. {row.remainingReturnableQuantity}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "conditionNotes",
      label: "Nota de condición",
      render: (row) => (
        <div className="min-w-40">
          <InputText
            disabled={row.remainingReturnableQuantity <= 0}
            value={row.conditionNotes}
            onChange={(e) => {
              const value = e.target.value;
              setRows((prev) =>
                prev.map((item) =>
                  item.productStockId === row.productStockId
                    ? { ...item, conditionNotes: value }
                    : item,
                ),
              );
            }}
            placeholder="Ej. Empaque sellado / sin uso"
            className={inputClassName}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <ScrollArea contentClassName="pb-4">
        <div className="flex flex-col gap-5">
          <div className="pr-10">
            <SectionHeader
              title="Generar devolución de inventario"
              subtitle="Registra los productos devueltos, motivo y evidencia fotográfica desde tu salida despachada."
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Salida:</span>
                <Badges
                  color="info"
                  className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700 whitespace-nowrap"
                  label={outputCode ?? "—"}
                />
              </span>
              {requestCode ? (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span>Solicitud:</span>
                  <Badges
                    color="info"
                    className="bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 whitespace-nowrap"
                    label={requestCode}
                  />
                </span>
              ) : null}
            </SectionHeader>
          </div>

          {!hasReturnableBalance ? (
            <Alert
              type="info"
              title="Sin saldo pendiente por devolver"
              message="Todos los artículos despachados en esta salida ya fueron devueltos en su totalidad."
            />
          ) : null}

          <div className="flex flex-col gap-3">
            <SectionHeader
              title="Datos de la devolución"
              subtitle="Seleccione el motivo y agregue observaciones sobre el estado de los productos."
            />

            <div className="flex flex-col gap-4">
              <Dropdown
                label="Motivo de devolución *"
                value={reason}
                options={RETURN_REASON_OPTIONS}
                onChange={(e: unknown) => {
                  const nextValue = String(
                    (e as { target?: { value?: unknown } })?.target?.value ?? e,
                  ) as InventoryReturnReason;
                  setReason(nextValue);
                }}
                appearance="dark"
                labelClassName={labelClassName}
                className={dropdownClassName}
              />

              <Textarea
                label="Observaciones"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Describe el estado físico del producto o motivo detallado..."
                rows={3}
                labelClassName={labelClassName}
              />
            </div>
          </div>

          <div className="min-w-0 [&>div]:h-auto [&>div]:flex-none">
            <DataTable
              title="Artículos despachados a devolver"
              maxHeight="none"
              data={rows}
              columns={itemColumns}
            />
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
            <ImageUploader
              title="Evidencia fotográfica *"
              description="Adjunta al menos una foto del producto o piezas a devolver. Formatos permitidos: JPG, PNG, WEBP."
              value={evidenceImages}
              onChange={(nextImages) => {
                setEvidenceImages(nextImages);
                if (nextImages.length > 0) {
                  setEvidenceError(null);
                }
              }}
              error={evidenceError}
              maxFiles={MAX_RETURN_EVIDENCE_IMAGES}
            />
          </div>

          {validationError ? (
            <Alert
              type="error"
              title="Validación requerida"
              message={validationError}
              onClose={() => setValidationError(null)}
            />
          ) : null}
        </div>
      </ScrollArea>

      <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
        <Button
          type="button"
          size="giant"
          label="Cancelar"
          onClick={onClose}
          disabled={createMutation.isPending}
          className={`${buttonCancelClass} h-11! px-6!`}
        />
        <Button
          type="button"
          size="giant"
          label="Registrar devolución · Ctrl+Enter"
          onClick={handleSubmit}
          disabled={createMutation.isPending || !hasReturnableBalance}
          isLoading={createMutation.isPending}
          className={`${buttonActionClass} h-11! px-6!`}
        />
      </footer>
    </>
  );
};

export const CreateReturnModal = function ({
  isOpen,
  onClose,
  isLoadingDetail = false,
  selectedOutput,
  detailData,
  supplyRequestDetail,
  fuelRequestDetail,
  onSuccess,
  onError,
}: CreateReturnModalProps) {
  const resolvedOutputId =
    supplyRequestDetail?.inventory_output_id ??
    fuelRequestDetail?.inventory_output_id ??
    selectedOutput?.inventory_output_id ??
    "";

  const resolvedOutputCode =
    supplyRequestDetail?.inventory_output_code ??
    fuelRequestDetail?.inventory_output_code ??
    selectedOutput?.output_code ??
    null;

  const resolvedRequestCode =
    supplyRequestDetail?.supply_request_code ??
    fuelRequestDetail?.fuel_request_code ??
    selectedOutput?.request_code ??
    null;

  const initialRows = useMemo<ReturnableItemRow[]>(() => {
    if (supplyRequestDetail?.items?.length) {
      return supplyRequestDetail.items.map((item) => {
        const dispatchedQty = item.amount;
        const alreadyReturnedQty = item.returned_quantity ?? 0;
        const remainingQty = Math.max(
          0,
          item.remaining_returnable_quantity ?? dispatchedQty - alreadyReturnedQty,
        );
        return {
          productStockId: item.product_stock_id,
          productName: item.product_stock_name || "Insumo",
          unitLabel: item.unit_measure_name || item.unit_measure_symbol || "",
          dispatchedQuantity: dispatchedQty,
          alreadyReturnedQuantity: alreadyReturnedQty,
          remainingReturnableQuantity: remainingQty,
          returnedQuantity: String(remainingQty),
          conditionNotes: "",
        };
      });
    }

    if (fuelRequestDetail) {
      const dispatchedQty = fuelRequestDetail.requested_quantity ?? 0;
      const alreadyReturnedQty = fuelRequestDetail.returned_quantity ?? 0;
      const remainingQty = Math.max(
        0,
        fuelRequestDetail.remaining_returnable_quantity ?? dispatchedQty - alreadyReturnedQty,
      );
      return [
        {
          productStockId: fuelRequestDetail.product_stock_id,
          productName: fuelRequestDetail.product_stock_name || "Combustible",
          unitLabel: fuelRequestDetail.unit_measure_symbol || "",
          dispatchedQuantity: dispatchedQty,
          alreadyReturnedQuantity: alreadyReturnedQty,
          remainingReturnableQuantity: remainingQty,
          returnedQuantity: String(remainingQty),
          conditionNotes: "",
        },
      ];
    }

    const stocks = detailData?.inventory_stock_informations ?? [];
    const stockById = new Map(stocks.map((s) => [s.inventory_stock_id, s]));

    if (detailData?.supply_request_detail?.items?.length) {
      return detailData.supply_request_detail.items
        .map((item, index) => {
          const stock =
            (item.product_stock_id ? stockById.get(item.product_stock_id) : undefined) ??
            stocks[index];
          const resolvedStockId = item.product_stock_id || stock?.inventory_stock_id;
          if (!resolvedStockId) return null;

          const unitLabel =
            stock?.unit_measure_name ||
            item.unit_measure_symbol ||
            stock?.unit_measure_symbol ||
            "";
          const dispatchedQty =
            stock?.dispatched_quantity && stock.dispatched_quantity > 0
              ? stock.dispatched_quantity
              : item.amount;
          const alreadyReturnedQty = stock?.returned_quantity ?? 0;
          const remainingQty = Math.max(
            0,
            stock?.used_quantity != null && stock?.dispatched_quantity && stock.dispatched_quantity > 0
              ? stock.used_quantity
              : dispatchedQty - alreadyReturnedQty,
          );

          return {
            productStockId: resolvedStockId,
            productName: item.product_stock_name || "Insumo",
            unitLabel,
            dispatchedQuantity: dispatchedQty,
            alreadyReturnedQuantity: alreadyReturnedQty,
            remainingReturnableQuantity: remainingQty,
            returnedQuantity: String(remainingQty),
            conditionNotes: "",
          };
        })
        .filter((row): row is ReturnableItemRow => row !== null);
    }

    if (detailData?.fuel_request_detail) {
      const fuel = detailData.fuel_request_detail;
      const stock =
        (fuel.product_stock_id ? stockById.get(fuel.product_stock_id) : undefined) ??
        stocks[0];
      const stockId = fuel.product_stock_id || stock?.inventory_stock_id;
      if (!stockId) return [];

      const unitLabel =
        stock?.unit_measure_name ||
        fuel.unit_measure_symbol ||
        stock?.unit_measure_symbol ||
        "";
      const dispatchedQty =
        stock?.dispatched_quantity && stock.dispatched_quantity > 0
          ? stock.dispatched_quantity
          : (fuel.requested_quantity ?? 0);
      const alreadyReturnedQty = stock?.returned_quantity ?? 0;
      const remainingQty = Math.max(
        0,
        stock?.used_quantity != null && stock?.dispatched_quantity && stock.dispatched_quantity > 0
          ? stock.used_quantity
          : dispatchedQty - alreadyReturnedQty,
      );

      return [
        {
          productStockId: stockId,
          productName: fuel.product_stock_name || "Combustible",
          unitLabel,
          dispatchedQuantity: dispatchedQty,
          alreadyReturnedQuantity: alreadyReturnedQty,
          remainingReturnableQuantity: remainingQty,
          returnedQuantity: String(remainingQty),
          conditionNotes: "",
        },
      ];
    }

    return [];
  }, [detailData, supplyRequestDetail, fuelRequestDetail]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="7xl"
      panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
      contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {isLoadingDetail ? (
        <div className="py-8">
          <Loader title="Cargando artículos de la salida..." />
        </div>
      ) : isOpen ? (
        <CreateReturnForm
          key={`${resolvedOutputId || "none"}-${initialRows.map((r) => `${r.productStockId}:${r.remainingReturnableQuantity}`).join(",")}`}
          initialRows={initialRows}
          inventoryOutputId={resolvedOutputId}
          outputCode={resolvedOutputCode}
          requestCode={resolvedRequestCode}
          onClose={onClose}
          onSuccess={onSuccess}
          onError={onError}
        />
      ) : null}
    </Modal>
  );
};
