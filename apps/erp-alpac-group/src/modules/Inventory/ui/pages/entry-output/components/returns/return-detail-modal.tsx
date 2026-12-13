import { Fragment, useState } from "react";
import {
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
import {
  Building2,
  CheckCircle2,
  FileText,
  ImageIcon,
  UserIcon,
  Warehouse,
} from "lucide-react";

import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { ImageUploader } from "@app/shared/components/image-uploader/image-uploader";
import { Loader } from "@app/shared/components/loaders/loader";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDateTime } from "../entradas/components/entradas-detail-modal/entradas-detail-modal.utils";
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

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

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

const formatReturnQty = (qty: number, row: InventoryReturnItemDto) => {
  const unit = row.unit_measure_name || row.unit_measure_symbol || "";
  return unit ? `${qty} ${unit}` : String(qty);
};

const ITEM_COLUMNS: TableColumn<InventoryReturnItemDto>[] = [
  {
    key: "product_code",
    label: "Código de producto",
    render: (row) =>
      row.product_code ? (
        <Badges
          color="info"
          className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono!"
          label={row.product_code}
        />
      ) : (
        "—"
      ),
  },
  {
    key: "product_name",
    label: "Producto",
    render: (row) => (
      <span className="font-medium text-slate-800 dark:text-slate-100">
        {row.product_name}
      </span>
    ),
  },
  {
    key: "dispatched_quantity",
    label: "Despachado",
    render: (row) => (
      <span className="tabular-nums">
        {formatReturnQty(row.dispatched_quantity, row)}
      </span>
    ),
  },
  {
    key: "returned_quantity",
    label: "Devuelto",
    render: (row) => (
      <span className="font-semibold tabular-nums text-blue-700 dark:text-blue-300">
        {formatReturnQty(row.returned_quantity, row)}
      </span>
    ),
  },
  {
    key: "unit_cost",
    label: "Costo unitario",
    render: (row) => (
      <span className="tabular-nums">{formatCurrency(row.unit_cost)}</span>
    ),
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
    normalized.includes("gerente")
  );
};

interface ReturnDetailContentProps {
  mode: "requests" | "warehouse";
  detailData: InventoryReturnDetailDto;
  isSubmittingAction: boolean;
  onClose: () => void;
  onReview: ReturnDetailModalProps["onReview"];
  onReceive: ReturnDetailModalProps["onReceive"];
  onResolve: ReturnDetailModalProps["onResolve"];
}

const ReturnDetailContent = function ({
  mode,
  detailData,
  isSubmittingAction,
  onClose,
  onReview,
  onReceive,
  onResolve,
}: ReturnDetailContentProps) {
  const { role } = useUserStore();
  const canApprove = canApproveReturnRole(role);

  const [isEvidenceGalleryOpen, setIsEvidenceGalleryOpen] = useState(false);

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

  const evidenceImages = (detailData.evidence_images ?? []).filter((img) =>
    Boolean(img.image_url),
  );
  const processedByName =
    detailData.received_by_user_name || detailData.resolved_by_user_name || "";
  const processedByPictureUrl =
    detailData.received_by_user_picture_url ||
    detailData.resolved_by_user_picture_url ||
    undefined;
  const processedAtRaw = detailData.received_at ?? detailData.resolved_at;
  const isRejected = detailData.status === "Rejected";
  const isRejectedAtApproval = isRejected && !processedByName;
  const isRejectedAtWarehouse = isRejected && Boolean(processedByName);
  const showInventoryEntryField = !isRejectedAtApproval;

  return (
    <>
      <ScrollArea contentClassName="pb-4">
        <div className="flex flex-col gap-5">
          <div className="pr-10">
            <SectionHeader
              title={`Devolución: ${detailData.code}`}
              subtitle="Consulta la información general, responsables, artículos y evidencias de la devolución."
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Estado:</span>
                <Badges
                  color="info"
                  className={`${RETURN_STATUS_BADGE_CLASS[detailData.status]} whitespace-nowrap`}
                  label={RETURN_STATUS_LABEL[detailData.status]}
                />
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Salida:</span>
                <Badges
                  color="info"
                  className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 whitespace-nowrap"
                  label={detailData.output_code}
                />
              </span>

              {detailData.request_code ? (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span>Solicitud:</span>
                  <Badges
                    color="info"
                    className="bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800 whitespace-nowrap"
                    label={detailData.request_code}
                  />
                </span>
              ) : null}

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span>Motivo:</span>
                <Badges
                  color="info"
                  className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 whitespace-nowrap"
                  label={RETURN_REASON_LABEL[detailData.reason]}
                />
              </span>
            </SectionHeader>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionHeader
                title="Información general"
                subtitle="Almacén, área de trabajo, centro de costo y observaciones de la devolución."
              />

              <div className="flex flex-wrap items-center gap-2">
                {detailData.acta_signed_url ? (
                  <a
                    href={detailData.acta_signed_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-4 text-sm font-medium text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                  >
                    <FileText size={16} />
                    <span>Ver Acta firmada</span>
                  </a>
                ) : null}

                {evidenceImages.length > 0 ? (
                  <Button
                    type="button"
                    size="giant"
                    icon={<ImageIcon size={16} />}
                    label={`Ver evidencias (${evidenceImages.length})`}
                    onClick={() => setIsEvidenceGalleryOpen(true)}
                    className="h-10! shrink-0 rounded-md! border! border-slate-300! bg-white! px-4! text-[14px]! text-slate-700! hover:bg-slate-50! dark:border-neutral-600! dark:bg-neutral-800! dark:text-slate-200! dark:hover:bg-neutral-700!"
                  />
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <DetailField
                  label="Almacén"
                  value={detailData.warehouse_name ?? "—"}
                  icon={<Warehouse size={18} className={ICON_CLASS} aria-hidden />}
                />

                <DetailField
                  label="Área y centro de costo"
                  value={detailData.work_area_name || "—"}
                  description={detailData.cost_center_name || undefined}
                  icon={<Building2 size={18} className={ICON_CLASS} aria-hidden />}
                />

                {detailData.resolution_type ? (
                  <DetailField
                    label="Resolución"
                    value={RETURN_RESOLUTION_LABEL[detailData.resolution_type]}
                    icon={<CheckCircle2 size={18} className={ICON_CLASS} aria-hidden />}
                  />
                ) : null}

                {detailData.credit_note_or_receipt_number ? (
                  <DetailField
                    label="Nota de Crédito / Recibo"
                    value={detailData.credit_note_or_receipt_number}
                    icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                  />
                ) : null}

                {detailData.observations ? (
                  <DetailField
                    label="Observaciones de devolución"
                    value={
                      <span className="whitespace-pre-line">
                        {detailData.observations}
                      </span>
                    }
                    icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                    containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                  />
                ) : null}

                {detailData.resolution_notes ? (
                  <DetailField
                    label="Notas de resolución"
                    value={
                      <span className="whitespace-pre-line">
                        {detailData.resolution_notes}
                      </span>
                    }
                    icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                    containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <SectionHeader
              title="Responsables de la devolución"
              subtitle="Solicitante, aprobación de jefatura y procesamiento de entrada a bodega."
            />

            <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
              <div
                className={`grid w-full grid-cols-1 gap-4 sm:grid-cols-2 ${
                  showInventoryEntryField ? "lg:grid-cols-3" : "lg:grid-cols-2"
                }`}
              >
                <DetailField
                  label="Generado por"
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
                          pictureUrl:
                            detailData.requested_by_user_picture_url ?? undefined,
                        }
                      : undefined
                  }
                  icon={
                    detailData.requested_by_user_name ? undefined : (
                      <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                    )
                  }
                />

                <DetailField
                  label={
                    isRejectedAtApproval
                      ? "Rechazado por (Jefe)"
                      : "Aprobado por (Jefe)"
                  }
                  value={detailData.approved_by_user_name || "Pendiente"}
                  description={
                    detailData.approved_at
                      ? `${isRejectedAtApproval ? "Rechazada" : "Aprobada"}: ${formatDateTime(detailData.approved_at)}`
                      : undefined
                  }
                  avatar={
                    detailData.approved_by_user_name
                      ? {
                          label: detailData.approved_by_user_name,
                          pictureUrl:
                            detailData.approved_by_user_picture_url ?? undefined,
                        }
                      : undefined
                  }
                  icon={
                    detailData.approved_by_user_name ? undefined : (
                      <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                    )
                  }
                />

                {showInventoryEntryField ? (
                  <DetailField
                    label={
                      isRejectedAtWarehouse
                        ? "Entrada rechazada por"
                        : "Entrada a inventario por"
                    }
                    value={processedByName || "Pendiente"}
                    description={
                      processedAtRaw
                        ? `${isRejectedAtWarehouse ? "Rechazada" : "Procesada"}: ${formatDateTime(processedAtRaw)}`
                        : undefined
                    }
                    avatar={
                      processedByName
                        ? {
                            label: processedByName,
                            pictureUrl: processedByPictureUrl,
                          }
                        : undefined
                    }
                    icon={
                      processedByName ? undefined : (
                        <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                      )
                    }
                  />
                ) : null}

                {detailData.rejection_reason ? (
                  <DetailField
                    label="Motivo de rechazo"
                    value={
                      <span className="whitespace-pre-line">
                        {detailData.rejection_reason}
                      </span>
                    }
                    icon={<FileText size={18} className={ICON_CLASS} aria-hidden />}
                    containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="min-w-0 [&>div]:h-auto [&>div]:flex-none">
            <DataTable
              title="Artículos en devolución"
              maxHeight="none"
              toolbarEnd={
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
                  {detailData.items.length}{" "}
                  {detailData.items.length === 1 ? "producto" : "productos"}
                </span>
              }
              data={detailData.items}
              columns={ITEM_COLUMNS}
            />
          </div>

          {mode === "requests" && detailData.status === "PendingApproval" && canApprove && showRejectInput ? (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
              <Textarea
                label="Motivo del rechazo *"
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Indica el motivo del rechazo..."
                labelClassName={labelClassName}
              />
            </div>
          ) : null}

          {mode === "warehouse" && detailData.status === "Approved" ? (
            <div className="flex flex-col gap-3">
              <SectionHeader
                title="Recepción física en bodega"
                subtitle="Registre las observaciones de recepción y el acta firmada si corresponde."
              />

              <div className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                {showWarehouseRejectInput ? (
                  <Textarea
                    label="Motivo del rechazo de entrada *"
                    rows={2}
                    value={warehouseRejectReason}
                    onChange={(e) => setWarehouseRejectReason(e.target.value)}
                    placeholder="Indica por qué no cumple conformidad para ingresar a inventario..."
                    labelClassName={labelClassName}
                  />
                ) : (
                  <Fragment>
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
                  </Fragment>
                )}
              </div>
            </div>
          ) : null}

          {mode === "warehouse" &&
          (detailData.status === "InTransit" || detailData.status === "UnderSupplierClaim") ? (
            <div className="flex flex-col gap-3">
              <SectionHeader
                title="Resolución y entrada a inventario"
                subtitle="Seleccione el tipo de resolución y agregue notas para cerrar el expediente."
              />

              <div className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                {showWarehouseRejectInput ? (
                  <Textarea
                    label="Motivo del rechazo de entrada *"
                    rows={2}
                    value={warehouseRejectReason}
                    onChange={(e) => setWarehouseRejectReason(e.target.value)}
                    placeholder="Indica por qué se rechaza el reingreso a inventario..."
                    labelClassName={labelClassName}
                  />
                ) : (
                  <Fragment>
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
                  </Fragment>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </ScrollArea>

      <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
        <Button
          type="button"
          size="giant"
          label="Cerrar"
          onClick={onClose}
          disabled={isSubmittingAction}
          className={`${buttonCancelClass} h-11! px-6!`}
        />

        {mode === "requests" && detailData.status === "PendingApproval" && canApprove ? (
          showRejectInput ? (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Cancelar rechazo"
                onClick={() => setShowRejectInput(false)}
                disabled={isSubmittingAction}
                className={`${buttonCancelClass} h-11! px-6!`}
              />
              <Button
                type="button"
                size="giant"
                label="Confirmar rechazo"
                onClick={() => onReview(false, rejectionReason.trim())}
                disabled={isSubmittingAction || !rejectionReason.trim()}
                isLoading={isSubmittingAction}
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
            </Fragment>
          ) : (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Rechazar"
                onClick={() => setShowRejectInput(true)}
                disabled={isSubmittingAction}
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
              <Button
                type="button"
                size="giant"
                label="Aprobar devolución"
                onClick={() => onReview(true)}
                disabled={isSubmittingAction}
                isLoading={isSubmittingAction}
                className={`${buttonActionClass} h-11! px-6!`}
              />
            </Fragment>
          )
        ) : null}

        {mode === "warehouse" && detailData.status === "Approved" ? (
          showWarehouseRejectInput ? (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Cancelar rechazo"
                onClick={() => setShowWarehouseRejectInput(false)}
                disabled={isSubmittingAction}
                className={`${buttonCancelClass} h-11! px-6!`}
              />
              <Button
                type="button"
                size="giant"
                label="Confirmar rechazo"
                onClick={() =>
                  onReceive(undefined, undefined, false, true, warehouseRejectReason.trim())
                }
                disabled={isSubmittingAction || !warehouseRejectReason.trim()}
                isLoading={isSubmittingAction}
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
            </Fragment>
          ) : (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Rechazar entrada"
                onClick={() => setShowWarehouseRejectInput(true)}
                disabled={isSubmittingAction}
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
              <Button
                type="button"
                size="giant"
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
                className={`${buttonActionClass} h-11! px-6!`}
              />
            </Fragment>
          )
        ) : null}

        {mode === "warehouse" &&
        (detailData.status === "InTransit" || detailData.status === "UnderSupplierClaim") ? (
          showWarehouseRejectInput ? (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Cancelar rechazo"
                onClick={() => setShowWarehouseRejectInput(false)}
                disabled={isSubmittingAction}
                className={`${buttonCancelClass} h-11! px-6!`}
              />
              <Button
                type="button"
                size="giant"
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
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
            </Fragment>
          ) : (
            <Fragment>
              <Button
                type="button"
                size="giant"
                label="Rechazar entrada"
                onClick={() => setShowWarehouseRejectInput(true)}
                disabled={isSubmittingAction}
                className="h-11! rounded-md! border! border-red-200! bg-red-50! px-6! text-[15px]! text-red-600! hover:bg-red-100! dark:border-red-500/30! dark:bg-red-500/10! dark:text-red-300! dark:hover:bg-red-500/20!"
              />
              <Button
                type="button"
                size="giant"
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
                className={`${buttonActionClass} h-11! px-6!`}
              />
            </Fragment>
          )
        ) : null}
      </footer>

      <Modal
        isOpen={isEvidenceGalleryOpen}
        onClose={() => setIsEvidenceGalleryOpen(false)}
        title="Evidencias de la devolución"
        description={`${evidenceImages.length} ${evidenceImages.length === 1 ? "imagen adjunta" : "imágenes adjuntas"}`}
        size="4xl"
        panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
        contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ScrollArea contentClassName="pb-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {evidenceImages.map((image, index) => (
              <a
                key={image.image_id || index}
                href={image.image_url ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-alpac-primary-400 dark:border-neutral-700 dark:bg-neutral-900"
              >
                <img
                  src={image.image_url ?? ""}
                  alt={`Evidencia de devolución ${index + 1}`}
                  className="h-64 w-full object-cover transition duration-200 group-hover:scale-[1.02]"
                />
              </a>
            ))}
          </div>
        </ScrollArea>
      </Modal>
    </>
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
      variant="default"
      size="7xl"
      panelClassName="flex h-[min(calc(100dvh-2rem),56rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
      contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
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
          onClose={onClose}
          onReview={onReview}
          onReceive={onReceive}
          onResolve={onResolve}
        />
      )}
    </Modal>
  );
};
