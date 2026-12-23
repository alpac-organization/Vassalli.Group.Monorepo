import { Fragment, useEffect, useState } from "react";
import {
  BanIcon,
  BuildingIcon,
  CalendarIcon,
  CoinsIcon,
  FileTextIcon,
  ImageIcon,
  MapPinIcon,
  PackageCheckIcon,
  PackageIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  TruckIcon,
  UserIcon,
} from "lucide-react";
import {
  Badges,
  Banner,
  Button,
  DataTable,
  MetricCardGrid,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";

import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatBranchDisplay } from "@app/shared/utils/branch-display.utils";
import { EntryStatus } from "@app/core/enums/entry-status.enum";
import { EntryTypeEnum } from "@app/core/enums/entry-type.enum";
import { useInventoryEntries } from "@app/modules/Inventory/ui/hooks/useInventoryEntries";
import {
  purchaseRequestStatusBadgeVariants,
  purchaseRequestTypeBadgeVariants,
} from "@app/modules/purchasing/ui/pages/purchase-requests/purchase-request.variants";

import { openInventoryEntryPdf } from "../../reports/inventory-entry-pdf/inventory-entry-pdf.generate";
import { BADGE_COLORS, COMPACT_BADGE_CLASS } from "./entradas-detail-modal.constants";
import {
  ORDER_ITEMS_COLUMNS,
  REQUEST_ITEMS_COLUMNS,
  getItemTotal,
} from "./entradas-detail-modal.columns";
import {
  EMPTY_VALUE,
  displayText,
  formatCurrency,
  formatDate,
  formatDateTime,
  resolveBadgeVariant,
} from "./entradas-detail-modal.utils";

import type {
  InventoryEntryItemDetail,
  InventoryEntryPurchaseRequestItem,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-entries.response";
import type { EntradasDetailModalProps } from "./entradas-detail-modal.types";

const ICON_CLASS = "text-slate-500 dark:text-slate-300";
const SECTION_GRID_CLASS = "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4";
const ITEMS_TABLE_WRAPPER_CLASS =
  "[&>div]:h-auto [&>div]:flex-none [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3 [&_th:nth-child(1)]:w-px [&_th:nth-child(2)]:w-px [&_th:nth-child(3)]:w-px";

const pluralize = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

export const EntradasDetailModal = function (props: EntradasDetailModalProps) {
   const {
      isOpen,
      onClose,
      entry,
      canAnnul = false,
      onProcessEntry,
      onAnnulEntry,
   } = props;
   const { companyId, moduleCode } = useUserStore();
   const { urlImage } = useCompanyStore();
   const [previewImage, setPreviewImage] = useState<string | null>(null);
   const [isEvidenceGalleryOpen, setIsEvidenceGalleryOpen] = useState(false);
   const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

   const { GetInventoryEntryDetailQuery } = useInventoryEntries({
      payloadGetInventoryEntryDetailRequest:
         isOpen && entry
            ? {
                 company_id: companyId,
                 module_code: moduleCode,
                 inventory_entry_id: entry.inventory_entry_id,
              }
            : undefined,
   });

   const detail    = GetInventoryEntryDetailQuery.data ?? null;
   const isLoading = GetInventoryEntryDetailQuery.isPending || GetInventoryEntryDetailQuery.isFetching;
   const hasError  = !isLoading && (GetInventoryEntryDetailQuery.isError || !detail);

   const current         = detail ?? entry;
   const branch          = current?.branch_information ?? null;
   const workArea        = current?.work_area_information ?? null;
   const purchaseRequest = detail?.purchase_request_information ?? null;
   const requestCreator  = purchaseRequest?.creator_user_information ?? null;
   const requesterName   = requestCreator?.fullname?.trim() || "";
   const requesterAvatar = requestCreator?.picture_url?.trim() || undefined;
   const requestApprover =
      purchaseRequest?.approved_by_user_information ??
      detail?.approved_by_user_information ??
      null;
   const approverName    =
      requestApprover?.fullname?.trim() ||
      detail?.approved_by_user_name?.trim() ||
      "";
   const approverAvatar  =
      requestApprover?.picture_url?.trim() ||
      (approverName && approverName === requesterName ? requesterAvatar : undefined);
   const processedByUser = detail?.processed_by_user_information ?? null;
   const processedByName =
      processedByUser?.fullname?.trim() ||
      detail?.processed_by_user_name?.trim() ||
      "";
   const processedByAvatar =
      processedByUser?.picture_url?.trim() ||
      (processedByName && processedByName === requesterName ? requesterAvatar : undefined);
   const registeredByUser = detail?.registered_by_user_information ?? null;
   const registeredByName =
      registeredByUser?.fullname?.trim() ||
      detail?.registered_by_user_name?.trim() ||
      "";
   const registeredByAvatar =
      registeredByUser?.picture_url?.trim() ||
      (registeredByName && registeredByName === requesterName ? requesterAvatar : undefined);
   const requestGeneratedAt = purchaseRequest?.created_at || purchaseRequest?.request_date || null;
   const entryGeneratedAt   = detail?.registered_at || detail?.created_at || current?.created_at || null;
   const annulledByUser  = purchaseRequest?.annulled_by_user_information ?? null;
   const annulledByName  = annulledByUser?.fullname?.trim() || "";
   const annulledByEmail = annulledByUser?.email?.trim() || undefined;
   const annulledByAvatar = annulledByUser?.picture_url?.trim() || undefined;
   const isCanceledEntry = current?.entry_status === "CancelEntry";
   const isAdjustmentEntry = current?.entry_type === "None";
   const isReturnEntry = current?.entry_type === "Return";
   const hideSupplierAndInvoice = isAdjustmentEntry || isReturnEntry;
   const annulmentReason =
      purchaseRequest?.annulment_reason?.trim() ||
      (isCanceledEntry ? detail?.observations?.trim() : "") ||
      "";
   const requestItems    = detail?.purchase_request_items ?? [];
   const orderItems      = detail?.items ?? [];
   const evidenceImages  = (detail?.evidence_images ?? []).filter((image) => Boolean(image.image_url));

   const showRequestItems = !isLoading && orderItems.length === 0 && requestItems.length > 0;
   const itemsCount       = showRequestItems ? requestItems.length : orderItems.length;
   const entryTotal       = orderItems.reduce((total, item) => total + getItemTotal(item), 0);

   const statusVariant = current ? EntryStatus[current.entry_status] : undefined;
   const typeVariant   = current ? EntryTypeEnum[current.entry_type] : undefined;
   const requestCode   = purchaseRequest?.code ?? current?.purchase_request_code ?? null;
   const requestStatus = resolveBadgeVariant(purchaseRequestStatusBadgeVariants, purchaseRequest?.request_status);
   const requestType   = resolveBadgeVariant(purchaseRequestTypeBadgeVariants, purchaseRequest?.request_type);

   const branchDisplay = formatBranchDisplay(branch, EMPTY_VALUE);

   const designatedCostCenters = (() => {
      const seen = new Map<string, { name: string; code: string | null }>();
      const sourceItems = showRequestItems ? requestItems : orderItems;

      for (const item of sourceItems) {
         const info = item.cost_center_information;
         const name = info?.cost_center_name ?? null;
         const code =
            info?.cost_center_code !== null && info?.cost_center_code !== undefined
               ? String(info.cost_center_code)
               : null;
         const key = info?.cost_center_id ?? name ?? code;

         if (key && (name || code) && !seen.has(key)) {
            seen.set(key, { name: name ?? code!, code: name ? code : null });
         }
      }

      if (seen.size === 0 && detail?.cost_center_information) {
         const info = detail.cost_center_information;
         const name = info.cost_center_name || String(info.cost_center_code ?? "");
         if (name) {
            seen.set(info.cost_center_id, {
               name,
               code: info.cost_center_code ? String(info.cost_center_code) : null,
            });
         }
      }

      return Array.from(seen.values());
   })();

   const canGeneratePdf =
      current?.entry_status === "ApprovedEntry" ||
      current?.entry_status === "CancelEntry";
   const canProcessEntry =
      Boolean(entry && onProcessEntry) &&
      current?.entry_status === "PendingReview";

   useEffect(() => {
      if (
         !isOpen ||
         !canProcessEntry ||
         !entry ||
         isLoading ||
         hasError ||
         isEvidenceGalleryOpen ||
         Boolean(previewImage)
      ) {
         return;
      }

      const handleKeyDown = (event: KeyboardEvent) => {
         if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "enter") {
            event.preventDefault();
            onProcessEntry?.(entry);
         }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [
      isOpen,
      canProcessEntry,
      entry,
      isLoading,
      hasError,
      isEvidenceGalleryOpen,
      previewImage,
      onProcessEntry,
   ]);

   const handleGeneratePdf = async () => {
      if (!detail || !canGeneratePdf) return;

      try {
         setIsGeneratingPdf(true);
         await openInventoryEntryPdf(detail, urlImage);
      } catch (error) {
         console.error("Error generating inventory entry PDF", error);
      } finally {
         setIsGeneratingPdf(false);
      }
   };

   const itemsCountBadge = (
      <Badges
         label={pluralize(itemsCount, "producto", "productos")}
         color={BADGE_COLORS.neutral}
         className={COMPACT_BADGE_CLASS}
      />
   );

   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         variant="default"
         size="7xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <ScrollArea contentClassName="pb-4">
            {!current ? (
            <Banner
               variant="info"
               title="Sin información"
               description="No se encontró información de la entrada."
            />
         ) : (
            <div className="flex flex-col gap-5" aria-busy={isLoading}>

               <div className="pr-10">
                  <SectionHeader
                     title={current.code ? `Entrada: ${current.code.toUpperCase()}` : "Entrada de inventario"}
                     subtitle={
                        isAdjustmentEntry
                           ? "Resumen de la entrada por ajuste de inventario y artículo pendiente de ingreso."
                           : isReturnEntry
                             ? "Resumen de la entrada por devolución y artículos devueltos a inventario."
                             : "Resumen general de la entrada de inventario, solicitud de compra y artículos registrados."
                     }
                  >
                     {statusVariant && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Estado:</span>
                           <Badges
                              label={statusVariant.label}
                              color={statusVariant.badgeColor}
                              className="whitespace-nowrap"
                           />
                        </span>
                     )}
                     {typeVariant && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Tipo de entrada:</span>
                           <Badges
                              label={typeVariant.label}
                              color={typeVariant.badgeColor}
                              className="whitespace-nowrap"
                           />
                        </span>
                     )}
                     {requestCode && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Solicitud de compra:</span>
                           <Badges
                              label={requestCode.toUpperCase()}
                              color={BADGE_COLORS.request}
                              className="whitespace-nowrap"
                           />
                        </span>
                     )}
                     {detail?.purchase_order_code && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Orden de compra:</span>
                           <Badges
                              label={detail.purchase_order_code.toUpperCase()}
                              color={BADGE_COLORS.request}
                              className="whitespace-nowrap"
                           />
                        </span>
                     )}
                  </SectionHeader>
               </div>

               {hasError ? (
                  <div className="flex flex-col gap-3">
                     <Banner
                        variant="error"
                        title="No se pudo cargar el detalle"
                        description="Ocurrió un problema al consultar la entrada de inventario. Intenta nuevamente."
                     />
                     <div className="flex justify-end">
                        <Button
                           type="button"
                           size="medium"
                           label="Reintentar"
                           onClick={() => void GetInventoryEntryDetailQuery.refetch()}
                           className="w-full! rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700! sm:w-auto!"
                        />
                     </div>
                  </div>
               ) : (
                  <Fragment>
                     {detail && (
                        <Fragment>
                           {isCanceledEntry && (
                              <div
                                 role="status"
                                 className="relative overflow-hidden rounded-xl border border-red-200/90 bg-gradient-to-br from-red-50/90 via-white to-rose-50/50 p-4 sm:p-5 dark:border-red-500/30 dark:from-red-950/35 dark:via-[#1f232b] dark:to-red-950/15"
                              >
                                 <span
                                    aria-hidden
                                    className="absolute inset-y-0 left-0 w-1 bg-red-500 dark:bg-red-400"
                                 />
                                 <div className="flex flex-col gap-3.5 pl-1.5">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                       <div className="flex items-start gap-3">
                                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/12 text-red-600 dark:border-red-400/30 dark:bg-red-500/20 dark:text-red-300">
                                             <BanIcon size={18} aria-hidden />
                                          </span>
                                          <div className="flex flex-col gap-0.5">
                                             <h4 className="m-0 text-sm font-semibold text-red-950 dark:text-red-200">
                                                Recepción descartada · Entrada anulada
                                             </h4>
                                             <p className="m-0 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                                Esta entrada fue anulada antes de su ingreso; no afectó las existencias ni generó movimientos en Kardex, y su requisición asociada quedó cancelada.
                                             </p>
                                          </div>
                                       </div>

                                       {annulledByName && (
                                          <div className="flex shrink-0 items-center gap-2 self-start rounded-full border border-red-200/80 bg-white/80 px-3 py-1 text-xs text-slate-700 dark:border-red-500/25 dark:bg-black/25 dark:text-slate-200">
                                             <UserIcon size={13} className="text-red-500 dark:text-red-300" aria-hidden />
                                             <span className="text-slate-500 dark:text-slate-400">Anulado por:</span>
                                             <span className="font-semibold text-slate-800 dark:text-white">
                                                {annulledByName}
                                             </span>
                                          </div>
                                       )}
                                    </div>

                                    {annulmentReason && (
                                       <div className="rounded-lg border border-red-200/70 bg-white/85 px-3.5 py-2.5 dark:border-red-500/20 dark:bg-black/25">
                                          <span className="block text-[11px] font-semibold tracking-wide text-red-700 uppercase dark:text-red-300">
                                             Motivo registrado
                                          </span>
                                          <p className="m-0 mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                                             {annulmentReason}
                                          </p>
                                       </div>
                                    )}
                                 </div>
                              </div>
                           )}

                           <MetricCardGrid
                              columns={3}
                              size="compact"
                              items={[
                                 {
                                    key: "entry-generated-at",
                                    title: "Orden de entrada generada",
                                    value: formatDateTime(entryGeneratedAt),
                                    icon: <CalendarIcon size={14} />,
                                    themeClass: "bg-sky-500",
                                 },
                                 {
                                    key: "items-count",
                                    title: "Cantidad de productos",
                                    value: pluralize(itemsCount, "producto", "productos"),
                                    icon: <PackageIcon size={14} />,
                                    themeClass: "bg-amber-500",
                                 },
                                 {
                                    key: "entry-total",
                                    title: "Total de la entrada",
                                    value: orderItems.length > 0 ? formatCurrency(entryTotal) : EMPTY_VALUE,
                                    icon: <CoinsIcon size={14} />,
                                    themeClass: "bg-emerald-500",
                                 },
                              ]}
                           />

                           <div className="flex flex-col gap-3">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                 <SectionHeader
                                    title="Información general"
                                    subtitle={
                                       isAdjustmentEntry
                                          ? "Datos de la sucursal, área, centro de costo y solicitante del ajuste de inventario."
                                          : isReturnEntry
                                            ? "Datos de la sucursal, área, centro de costo y responsables de la devolución."
                                            : "Datos de la sucursal, área, centro de costo destino y proveedor de la entrada."
                                    }
                                 />
                                 <Button
                                    type="button"
                                    size="giant"
                                    icon={<ImageIcon size={18} />}
                                    label={
                                       evidenceImages.length > 0
                                          ? `Ver evidencias (${evidenceImages.length})`
                                          : "Sin evidencias"
                                    }
                                    disabled={evidenceImages.length === 0}
                                    onClick={() => setIsEvidenceGalleryOpen(true)}
                                    className="h-11! shrink-0 rounded-md! px-5! text-[15px]! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                                 />
                              </div>

                              <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                                 <div
                                    className={
                                       hideSupplierAndInvoice
                                          ? `grid w-full grid-cols-1 gap-4 sm:grid-cols-2 ${
                                               isAdjustmentEntry || processedByName
                                                  ? "lg:grid-cols-3"
                                                  : "lg:grid-cols-2"
                                            }`
                                          : SECTION_GRID_CLASS
                                    }
                                 >
                                    <DetailField
                                       label="Sucursal"
                                       value={branchDisplay.primary}
                                       description={branchDisplay.secondary}
                                       icon={<MapPinIcon size={18} className={ICON_CLASS} aria-hidden />}
                                    />
                                    <DetailField
                                       label="Área y centro de costo"
                                       value={displayText(workArea?.work_area_name)}
                                       description={
                                          designatedCostCenters.length === 0
                                             ? "Centro de costo: Por asignar"
                                             : designatedCostCenters.length === 1
                                                ? `Centro de costo: ${designatedCostCenters[0].name}`
                                                : `Centros de costo: ${designatedCostCenters.map((cc) => cc.name).join(" · ")}`
                                       }
                                       icon={<BuildingIcon size={18} className={ICON_CLASS} aria-hidden />}
                                    />
                                    {hideSupplierAndInvoice ? (
                                       isAdjustmentEntry || processedByName ? (
                                          <DetailField
                                             label={
                                                isAdjustmentEntry
                                                   ? "Ajuste solicitado por"
                                                   : "Devolución autorizada por"
                                             }
                                             value={processedByName || EMPTY_VALUE}
                                             description={
                                                detail.processed_at
                                                   ? `${isAdjustmentEntry ? "Solicitado" : "Autorizado"}: ${formatDateTime(detail.processed_at)}`
                                                   : undefined
                                             }
                                             avatar={
                                                processedByName
                                                   ? {
                                                        label: processedByName,
                                                        pictureUrl: processedByAvatar,
                                                     }
                                                   : undefined
                                             }
                                             icon={
                                                processedByName ? undefined : (
                                                   <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                                                )
                                             }
                                          />
                                       ) : null
                                    ) : (
                                       <>
                                          <DetailField
                                             label="Proveedor"
                                             value={displayText(detail.supplier_name)}
                                             icon={<TruckIcon size={18} className={ICON_CLASS} aria-hidden />}
                                          />
                                          <DetailField
                                             label="Datos de factura"
                                             value={
                                                detail.invoice_number?.trim()
                                                   ? `Nº: ${detail.invoice_number.trim()}`
                                                   : EMPTY_VALUE
                                             }
                                             description={
                                                detail.invoice_date
                                                   ? `Fecha: ${formatDate(detail.invoice_date)}`
                                                   : undefined
                                             }
                                             icon={<ReceiptTextIcon size={18} className={ICON_CLASS} aria-hidden />}
                                          />
                                       </>
                                    )}
                                    <DetailField
                                       label="Entrada procesada por"
                                       value={registeredByName || "Pendiente de procesar"}
                                       description={
                                          detail.registered_at
                                             ? `Procesada: ${formatDateTime(detail.registered_at)}`
                                             : undefined
                                       }
                                       avatar={
                                          registeredByName
                                             ? {
                                                  label: registeredByName,
                                                  pictureUrl: registeredByAvatar,
                                               }
                                             : undefined
                                       }
                                       icon={
                                          registeredByName ? undefined : (
                                             <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                                          )
                                       }
                                    />
                                    {detail.observations &&
                                       !(isCanceledEntry && detail.observations.trim() === annulmentReason) && (
                                          <DetailField
                                             label="Observaciones"
                                             value={
                                                <span className="whitespace-pre-line">
                                                   {detail.observations}
                                                </span>
                                             }
                                             icon={<FileTextIcon size={18} className={ICON_CLASS} aria-hidden />}
                                             containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
                                          />
                                       )}
                                 </div>
                              </div>
                           </div>

                           {purchaseRequest && (
                              <div className="flex flex-col gap-3">
                                 <SectionHeader
                                    title="Solicitud de compra"
                                    subtitle="Información de la solicitud de compra que originó la entrada."
                                 />

                                 <div className="flex flex-wrap items-center gap-3">
                                    <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-slate-100">
                                       <span>Tipo de solicitud:</span>
                                       <Badges
                                          label={requestType.label}
                                          color={requestType.badgeColor}
                                          className="whitespace-nowrap"
                                       />
                                    </div>
                                    <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-slate-100">
                                       <span>Estado de la solicitud de compra:</span>
                                       <Badges
                                          label={requestStatus.label}
                                          color={requestStatus.badgeColor}
                                          className="whitespace-nowrap"
                                       />
                                    </div>
                                    {detail?.purchase_order_code && (
                                       <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-slate-100">
                                          <span>Orden de compra asociada:</span>
                                          <Badges
                                             label={detail.purchase_order_code.toUpperCase()}
                                             color={BADGE_COLORS.request}
                                             className="whitespace-nowrap"
                                          />
                                       </div>
                                    )}
                                 </div>

                                 <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                                    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                       <DetailField
                                          label="Solicitado por"
                                          value={displayText(requesterName)}
                                          description={
                                             requestGeneratedAt
                                                ? `Solicitada: ${formatDateTime(requestGeneratedAt)}`
                                                : undefined
                                          }
                                          avatar={
                                             requesterName
                                                ? {
                                                     label: requesterName,
                                                     pictureUrl: requesterAvatar,
                                                  }
                                                : undefined
                                          }
                                          icon={
                                             requesterName ? undefined : (
                                                <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                                             )
                                          }
                                       />

                                       <DetailField
                                          label="Aprobado por (Jefe)"
                                          value={approverName || "Pendiente de aprobación"}
                                          description={
                                             purchaseRequest.revision_date
                                                ? `Aprobada: ${formatDateTime(purchaseRequest.revision_date)}`
                                                : undefined
                                          }
                                          avatar={
                                             approverName
                                                ? {
                                                     label: approverName,
                                                     pictureUrl: approverAvatar,
                                                  }
                                                : undefined
                                          }
                                          icon={
                                             approverName ? undefined : (
                                                <ShieldCheckIcon
                                                   size={18}
                                                   className={ICON_CLASS}
                                                   aria-hidden
                                                />
                                             )
                                          }
                                       />

                                       <DetailField
                                          label="Orden de compra procesada por"
                                          value={displayText(processedByName)}
                                          description={
                                             (detail?.processed_at ?? entryGeneratedAt)
                                                ? `Procesada: ${formatDateTime(detail?.processed_at ?? entryGeneratedAt)}`
                                                : undefined
                                          }
                                          avatar={
                                             processedByName
                                                ? {
                                                     label: processedByName,
                                                     pictureUrl: processedByAvatar,
                                                  }
                                                : undefined
                                          }
                                          icon={
                                             processedByName ? undefined : (
                                                <UserIcon size={18} className={ICON_CLASS} aria-hidden />
                                             )
                                          }
                                       />

                                       {annulledByName && (
                                          <DetailField
                                             label="Anulado por"
                                             value={annulledByName}
                                             description={annulledByEmail}
                                             avatar={{
                                                label: annulledByName,
                                                pictureUrl: annulledByAvatar,
                                             }}
                                          />
                                       )}

                                       {annulmentReason && (
                                          <DetailField
                                             label="Motivo de anulación"
                                             value={annulmentReason}
                                             containerClass="col-span-full min-w-0"
                                          />
                                       )}
                                    </div>
                                 </div>
                              </div>
                           )}
                        </Fragment>
                     )}

                     <div
                        className={
                           hideSupplierAndInvoice
                              ? "[&>div]:h-auto [&>div]:flex-none [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3"
                              : ITEMS_TABLE_WRAPPER_CLASS
                        }
                     >
                        {showRequestItems ? (
                           <DataTable<InventoryEntryPurchaseRequestItem>
                              title="Productos solicitados"
                              data={requestItems}
                              columns={REQUEST_ITEMS_COLUMNS}
                              getRowKey={(item) => item.purchase_request_item_id}
                              maxHeight="none"
                              toolbarEnd={itemsCountBadge}
                           />
                        ) : (
                           <DataTable<InventoryEntryItemDetail>
                              title="Productos solicitados"
                              data={orderItems}
                              columns={
                                 hideSupplierAndInvoice
                                    ? ORDER_ITEMS_COLUMNS.filter(
                                         (col) =>
                                            col.key !== "supplier_name" &&
                                            col.key !== "quotation_id",
                                      )
                                    : ORDER_ITEMS_COLUMNS
                              }
                              isLoading={isLoading}
                              getRowKey={(item) => item.purchase_order_item_id ?? item.product_id}
                              maxHeight="none"
                              toolbarEnd={isLoading ? undefined : itemsCountBadge}
                           />
                        )}
                     </div>
                  </Fragment>
               )}
            </div>
         )}
         </ScrollArea>

         {canProcessEntry && entry && (
            <div className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-700">
               <div>
                  {canAnnul && onAnnulEntry && (
                     <Button
                        type="button"
                        size="giant"
                        disabled={isLoading || hasError}
                        icon={<BanIcon size={16} />}
                        label="Anular entrada"
                        onClick={() => onAnnulEntry(entry)}
                        className="w-full! rounded-md! px-6! text-[15px]! bg-rose-500/85! text-white! hover:bg-rose-500! sm:w-auto! dark:bg-rose-500/75! dark:hover:bg-rose-500!"
                     />
                  )}
               </div>

               <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <Button
                     type="button"
                     size="giant"
                     disabled={isLoading}
                     label="Cerrar"
                     onClick={onClose}
                     className="w-full! rounded-md! px-6! text-[15px]! bg-slate-500! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700! dark:hover:bg-slate-600!"
                  />
                  <Button
                     type="button"
                     size="giant"
                     disabled={isLoading || hasError}
                     icon={<PackageCheckIcon size={16} />}
                     label="Procesar entrada de inventario · Ctrl+Enter"
                     onClick={() => onProcessEntry?.(entry)}
                     className="w-full! rounded-md! px-6! text-[15px]! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
                  />
               </div>
            </div>
         )}

         {!canProcessEntry && canGeneratePdf && (
            <div className="mt-3 flex shrink-0 justify-end border-t border-slate-200 pt-4 dark:border-neutral-700">
               <Button
                  type="button"
                  size="giant"
                  label="Generar documento de entrada"
                  icon={<FileTextIcon size={17} />}
                  isLoading={isGeneratingPdf}
                  disabled={isLoading || hasError || !detail || isGeneratingPdf}
                  onClick={() => void handleGeneratePdf()}
                  className="w-full! rounded-md! px-6! text-[15px]! bg-alpac-primary-500! text-white! hover:bg-alpac-primary-600! sm:w-auto! dark:bg-alpac-primary-700! dark:hover:bg-alpac-primary-600!"
               />
            </div>
         )}

         <Modal
            isOpen={isEvidenceGalleryOpen}
            onClose={() => setIsEvidenceGalleryOpen(false)}
            title="Evidencias de la entrada"
            description={pluralize(evidenceImages.length, "imagen adjunta", "imágenes adjuntas")}
            size="4xl"
            panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
            contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
         >
            <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />
            <ScrollArea contentClassName="pb-2">
               <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {evidenceImages.map((image, index) => (
                     <button
                        key={image.image_id}
                        type="button"
                        onClick={() => setPreviewImage(image.image_url)}
                        aria-label={`Ver evidencia ${index + 1}`}
                        className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-alpac-primary-400 dark:border-neutral-600 dark:bg-neutral-800"
                     >
                        <img
                           src={image.image_url ?? undefined}
                           alt={`Evidencia de la entrada ${index + 1}`}
                           loading="lazy"
                           className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                           <ImageIcon size={13} aria-hidden />
                           Ampliar
                        </span>
                     </button>
                  ))}
               </div>
            </ScrollArea>
         </Modal>

         <Modal
            isOpen={Boolean(previewImage)}
            onClose={() => setPreviewImage(null)}
            title="Vista previa de evidencia"
            size="3xl"
         >
            {previewImage && (
               <div className="flex h-full max-h-[80vh] w-full items-center justify-center rounded-md bg-slate-100 p-2 dark:bg-black/50">
                  <img
                     src={previewImage}
                     alt="Evidencia ampliada"
                     className="max-h-full max-w-full object-contain drop-shadow-lg"
                  />
               </div>
            )}
         </Modal>
      </Modal>
   );
};
