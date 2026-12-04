import { useState } from "react";
import {
  Avatar,
  Badges,
  Button,
  DataTable,
  Dropdown,
  InputText,
  Modal,
  Textarea,
  type TableColumn,
} from "@alpac/design-system";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Wallet,
  Warehouse,
} from "lucide-react";

import { DetailField } from "@app/shared/components/detail-field/detail-field";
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
import {
  RETURN_REASON_LABEL,
  RETURN_RESOLUTION_LABEL,
  RETURN_RESOLUTION_OPTIONS,
  RETURN_STATUS_BADGE_CLASS,
  RETURN_STATUS_LABEL,
} from "./returns.constants";

import type { ImageOutput } from "@app/shared/components/image-uploader/image-uploader.types";
import type { InventoryReturnResolutionType } from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";
import type {
  InventoryReturnDetailDto,
  InventoryReturnItemDto,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";

export interface ReturnDetailModalProps {
  mode?: "requests" | "warehouse";
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  detailData?: InventoryReturnDetailDto;
  isSubmittingAction: boolean;
  onReview: (approve: boolean, rejectionReason?: string) => void;
  onReceive: (
    actaSignedBase64?: string,
    observations?: string,
    sendToSupplierClaim?: boolean,
    rejectEntry?: boolean,
    rejectionReason?: string,
  ) => void;
  onResolve: (
    resolutionType: InventoryReturnResolutionType,
    resolutionNotes?: string,
    creditNoteOrReceiptNumber?: string,
    rejectEntry?: boolean,
    rejectionReason?: string,
  ) => void;
}

const ITEM_COLUMNS: TableColumn<InventoryReturnItemDto>[] = [
  {
    key: "product_code",
    label: "Código",
  },
  {
    key: "product_name",
    label: "Producto",
  },
  {
    key: "unit_measure_symbol",
    label: "U/M",
    render: (row) => row.unit_measure_symbol || row.unit_measure_name,
  },
  {
    key: "dispatched_quantity",
    label: "Despachado",
    render: (row) => `${row.dispatched_quantity} ${row.unit_measure_symbol}`,
  },
  {
    key: "returned_quantity",
    label: "Devuelto",
    render: (row) => (
      <span className="font-semibold text-blue-700 dark:text-blue-300">
        {row.returned_quantity} {row.unit_measure_symbol}
      </span>
    ),
  },
  {
    key: "unit_cost",
    label: "Costo Unit.",
    render: (row) => row.unit_cost.toFixed(2),
  },
  {
    key: "condition_notes",
    label: "Condición",
    render: (row) => row.condition_notes || "—",
  },
];

const canApproveReturnRole = (role?: string | null): boolean => {
  const normalized = (role ?? "").trim().toLowerCase();
  return (
    normalized.includes("admin") ||
    normalized.includes("manager") ||
    normalized.includes("gerente") ||
    normalized.includes("supervisor")
  );
};

interface ReturnDetailContentProps {
  mode: "requests" | "warehouse";
  detailData: InventoryReturnDetailDto;
  isSubmittingAction: boolean;
  onReview: ReturnDetailModalProps["onReview"];
  onReceive: ReturnDetailModalProps["onReceive"];
  onResolve: ReturnDetailModalProps["onResolve"];
}

const ReturnDetailContent = function ({
  mode,
  detailData,
  isSubmittingAction,
  onReview,
  onReceive,
  onResolve,
}: ReturnDetailContentProps) {
  const { role } = useUserStore();
  const canApprove = canApproveReturnRole(role);

  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const [warehouseRejectReason, setWarehouseRejectReason] = useState("");
  const [showWarehouseRejectInput, setShowWarehouseRejectInput] = useState(false);

  const [actaImages, setActaImages] = useState<ImageOutput[]>([]);
  const [receiveObservations, setReceiveObservations] = useState("");
  const [sendToSupplierClaim, setSendToSupplierClaim] = useState(
    detailData.reason === "IncorrectOrWrongProduct",
  );

  const [resolutionType, setResolutionType] =
    useState<InventoryReturnResolutionType>("ReturnToStock");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [creditNoteNumber, setCreditNoteNumber] = useState("");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badges
            color="info"
            className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
            label={detailData.code}
          />
          <Badges
            color="info"
            className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
            label={`Salida: ${detailData.output_code}`}
          />
          {detailData.request_code ? (
            <Badges
              color="info"
              className="bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800"
              label={detailData.request_code}
            />
          ) : null}
        </div>
        <Badges
          color="info"
          className={RETURN_STATUS_BADGE_CLASS[detailData.status]}
          label={RETURN_STATUS_LABEL[detailData.status]}
        />
      </div>

      <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
          Información de la Devolución
        </h3>

        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 dark:border-neutral-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Generado por
            </span>
            <Avatar
              label={detailData.requested_by_user_name || "—"}
              description={detailData.requested_by_user_email ?? undefined}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailField
              compact
              icon={<Building2 size={16} />}
              label="Área"
              value={detailData.work_area_name || "—"}
            />
            <DetailField
              compact
              icon={<CalendarDays size={16} />}
              label="Fecha de devolución"
              value={
                detailData.created_at
                  ? new Date(detailData.created_at).toLocaleString()
                  : "—"
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField
            compact
            icon={<ClipboardList size={16} />}
            label="Motivo de devolución"
            value={RETURN_REASON_LABEL[detailData.reason]}
          />
          <DetailField
            compact
            icon={<Wallet size={16} />}
            label="Centro de costo"
            value={detailData.cost_center_name || "—"}
          />
          <DetailField
            compact
            icon={<Warehouse size={16} />}
            label="Almacén"
            value={detailData.warehouse_name ?? "—"}
          />
          <DetailField
            compact
            icon={<CheckCircle2 size={16} />}
            label="Resolución"
            value={
              detailData.resolution_type
                ? RETURN_RESOLUTION_LABEL[detailData.resolution_type]
                : "Pendiente"
            }
          />
          {detailData.credit_note_or_receipt_number ? (
            <DetailField
              compact
              icon={<FileText size={16} />}
              label="Nota de Crédito / Recibo"
              value={detailData.credit_note_or_receipt_number}
            />
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-neutral-700">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Aprobado por
              </span>
              {detailData.approved_at ? (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {new Date(detailData.approved_at).toLocaleDateString()}
                </span>
              ) : null}
            </div>
            <Avatar
              label={detailData.approved_by_user_name || "Pendiente (Gerente / Admin)"}
              description={detailData.approved_by_user_email ?? undefined}
            />
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-neutral-700">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Recibido en bodega por
              </span>
              {detailData.received_at ? (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {new Date(detailData.received_at).toLocaleDateString()}
                </span>
              ) : null}
            </div>
            <Avatar
              label={detailData.received_by_user_name || "Pendiente"}
              description={detailData.received_by_user_email ?? undefined}
            />
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-neutral-700">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Resuelto por
              </span>
              {detailData.resolved_at ? (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {new Date(detailData.resolved_at).toLocaleDateString()}
                </span>
              ) : null}
            </div>
            <Avatar
              label={detailData.resolved_by_user_name || "Pendiente"}
              description={detailData.resolved_by_user_email ?? undefined}
            />
          </div>
        </div>

        {detailData.observations || detailData.resolution_notes || detailData.rejection_reason ? (
          <div className="grid grid-cols-1 gap-4 rounded-md border border-slate-200 p-3 dark:border-neutral-700 md:grid-cols-2">
            <div className="flex flex-col gap-1 md:pr-4 md:border-r md:border-slate-200 dark:md:border-neutral-700">
              <p className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                OBSERVACIONES DE DEVOLUCIÓN
              </p>
              <p className="whitespace-pre-line text-[13px] text-slate-700 dark:text-slate-200">
                {detailData.observations ?? "Sin observaciones."}
              </p>
            </div>
            <div className="flex flex-col gap-1 md:pl-4">
              <p className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                {detailData.rejection_reason ? "MOTIVO DE RECHAZO" : "NOTAS DE RESOLUCIÓN"}
              </p>
              <p className="whitespace-pre-line text-[13px] text-slate-700 dark:text-slate-200">
                {detailData.rejection_reason ?? detailData.resolution_notes ?? "Sin notas."}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      <div className="shrink-0 [&>div]:h-auto [&>div]:flex-none">
        <DataTable
          title="Artículos en devolución"
          data={detailData.items}
          columns={ITEM_COLUMNS}
        />
      </div>

      {detailData.evidence_images.length > 0 || detailData.acta_signed_url ? (
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
            Evidencia fotográfica y Acta
          </h3>
          <div className="flex flex-wrap gap-3">
            {detailData.evidence_images.map((img) =>
              img.image_url ? (
                <a
                  key={img.image_id}
                  href={img.image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-lg border border-slate-200 dark:border-neutral-700"
                >
                  <img
                    src={img.image_url}
                    alt="Evidencia de devolución"
                    className="h-24 w-24 object-cover"
                  />
                </a>
              ) : null,
            )}
            {detailData.acta_signed_url ? (
              <a
                href={detailData.acta_signed_url}
                target="_blank"
                rel="noreferrer"
                className="flex h-24 items-center rounded-lg border border-blue-200 bg-blue-50 px-4 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
              >
                Ver Acta firmada
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      {mode === "requests" && detailData.status === "PendingApproval" && canApprove ? (
        showRejectInput ? (
          <div className="flex flex-col gap-3 pt-2">
            <Textarea
              label="Motivo del rechazo *"
              rows={2}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Indica el motivo del rechazo..."
              labelClassName={labelClassName}
            />
            <div className="flex justify-end gap-2">
              <Button
                label="Cancelar"
                onClick={() => setShowRejectInput(false)}
                disabled={isSubmittingAction}
                className={`${buttonCancelClass} h-10! min-w-44! px-5!`}
              />
              <Button
                label="Confirmar rechazo"
                onClick={() => onReview(false, rejectionReason.trim())}
                disabled={isSubmittingAction || !rejectionReason.trim()}
                isLoading={isSubmittingAction}
                className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
              />
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2 pt-2">
            <Button
              label="Rechazar"
              onClick={() => setShowRejectInput(true)}
              disabled={isSubmittingAction}
              className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
            />
            <Button
              label="Aprobar devolución"
              onClick={() => onReview(true)}
              disabled={isSubmittingAction}
              isLoading={isSubmittingAction}
              className={`${buttonActionClass} h-10! min-w-44! px-5!`}
            />
          </div>
        )
      ) : null}

      {mode === "warehouse" && detailData.status === "Approved" ? (
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
            Recepción física en bodega
          </h3>
          {showWarehouseRejectInput ? (
            <div className="flex flex-col gap-3">
              <Textarea
                label="Motivo del rechazo de entrada *"
                rows={2}
                value={warehouseRejectReason}
                onChange={(e) => setWarehouseRejectReason(e.target.value)}
                placeholder="Indica por qué no cumple conformidad para ingresar a inventario..."
                labelClassName={labelClassName}
              />
              <div className="flex justify-end gap-2">
                <Button
                  label="Cancelar"
                  onClick={() => setShowWarehouseRejectInput(false)}
                  disabled={isSubmittingAction}
                  className={`${buttonCancelClass} h-10! min-w-44! px-5!`}
                />
                <Button
                  label="Confirmar rechazo"
                  onClick={() =>
                    onReceive(undefined, undefined, false, true, warehouseRejectReason.trim())
                  }
                  disabled={isSubmittingAction || !warehouseRejectReason.trim()}
                  isLoading={isSubmittingAction}
                  className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
                />
              </div>
            </div>
          ) : (
            <>
              <InputText
                label="Observaciones de recepción"
                value={receiveObservations}
                onChange={(e) => setReceiveObservations(e.target.value)}
                placeholder="Condición física al recibir en bodega..."
                className={inputClassName}
                labelClassName={labelClassName}
              />
              <ImageUploader
                title="Acta firmada (opcional)"
                description="Adjunta la foto del Acta firmada. Formatos: JPG, PNG, WEBP."
                value={actaImages}
                onChange={setActaImages}
                maxFiles={1}
              />
              {detailData.reason === "IncorrectOrWrongProduct" ? (
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={sendToSupplierClaim}
                    onChange={(e) => setSendToSupplierClaim(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                  />
                  Enviar a revisión con Administración / reclamo a proveedor
                </label>
              ) : null}
              <div className="flex justify-end gap-2">
                <Button
                  label="Rechazar entrada"
                  onClick={() => setShowWarehouseRejectInput(true)}
                  disabled={isSubmittingAction}
                  className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
                />
                <Button
                  label="Confirmar recepción"
                  onClick={() =>
                    onReceive(
                      actaImages[0]?.base64 || undefined,
                      receiveObservations.trim() || undefined,
                      sendToSupplierClaim,
                      false,
                    )
                  }
                  disabled={isSubmittingAction}
                  isLoading={isSubmittingAction}
                  className={`${buttonActionClass} h-10! min-w-44! px-5!`}
                />
              </div>
            </>
          )}
        </section>
      ) : null}

      {mode === "warehouse" &&
      (detailData.status === "InTransit" || detailData.status === "UnderSupplierClaim") ? (
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-neutral-700">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
            Resolución y entrada a inventario
          </h3>
          {showWarehouseRejectInput ? (
            <div className="flex flex-col gap-3">
              <Textarea
                label="Motivo del rechazo de entrada *"
                rows={2}
                value={warehouseRejectReason}
                onChange={(e) => setWarehouseRejectReason(e.target.value)}
                placeholder="Indica por qué se rechaza el reingreso a inventario..."
                labelClassName={labelClassName}
              />
              <div className="flex justify-end gap-2">
                <Button
                  label="Cancelar"
                  onClick={() => setShowWarehouseRejectInput(false)}
                  disabled={isSubmittingAction}
                  className={`${buttonCancelClass} h-10! min-w-44! px-5!`}
                />
                <Button
                  label="Confirmar rechazo"
                  onClick={() =>
                    onResolve(
                      resolutionType,
                      undefined,
                      undefined,
                      true,
                      warehouseRejectReason.trim(),
                    )
                  }
                  disabled={isSubmittingAction || !warehouseRejectReason.trim()}
                  isLoading={isSubmittingAction}
                  className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
                />
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Dropdown
                  label="Tipo de resolución *"
                  value={resolutionType}
                  options={RETURN_RESOLUTION_OPTIONS}
                  onChange={(e: unknown) => {
                    const nextValue = String(
                      (e as { target?: { value?: unknown } })?.target?.value ?? e,
                    ) as InventoryReturnResolutionType;
                    setResolutionType(nextValue);
                  }}
                  appearance="dark"
                  labelClassName={labelClassName}
                  className={dropdownClassName}
                />

                {resolutionType === "SupplierCreditNoteOrCash" ? (
                  <InputText
                    label="N° de Nota de Crédito o comprobante *"
                    value={creditNoteNumber}
                    onChange={(e) => setCreditNoteNumber(e.target.value)}
                    placeholder="NC-000123"
                    className={inputClassName}
                    labelClassName={labelClassName}
                  />
                ) : null}
              </div>
              <Textarea
                label="Notas de resolución / ajuste contable"
                rows={2}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Detalle de resolución o referencia contable..."
                labelClassName={labelClassName}
              />
              <div className="flex justify-end gap-2">
                <Button
                  label="Rechazar entrada"
                  onClick={() => setShowWarehouseRejectInput(true)}
                  disabled={isSubmittingAction}
                  className="rounded-md! h-10! min-w-44! px-5! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 text-[14px] font-semibold"
                />
                <Button
                  label="Procesar entrada"
                  onClick={() =>
                    onResolve(
                      resolutionType,
                      resolutionNotes.trim() || undefined,
                      creditNoteNumber.trim() || undefined,
                      false,
                    )
                  }
                  disabled={
                    isSubmittingAction ||
                    (resolutionType === "SupplierCreditNoteOrCash" && !creditNoteNumber.trim())
                  }
                  isLoading={isSubmittingAction}
                  className={`${buttonActionClass} h-10! min-w-44! px-5!`}
                />
              </div>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
};

export const ReturnDetailModal = function ({
  mode = "warehouse",
  isOpen,
  onClose,
  isLoading,
  detailData,
  isSubmittingAction,
  onReview,
  onReceive,
  onResolve,
}: ReturnDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detalle de devolución de inventario"
      description="Consulta el expediente de devolución, aprobación, recepción en tránsito y cierre en Kárdex."
      variant="default"
      size="6xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {isLoading ? (
        <div className="py-8">
          <Loader title="Cargando detalle de la devolución..." />
        </div>
      ) : !detailData ? (
        <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No se encontró información de la devolución.
        </div>
      ) : (
        <ReturnDetailContent
          key={`${detailData.inventory_return_id}-${detailData.status}`}
          mode={mode}
          detailData={detailData}
          isSubmittingAction={isSubmittingAction}
          onReview={onReview}
          onReceive={onReceive}
          onResolve={onResolve}
        />
      )}
    </Modal>
  );
};
