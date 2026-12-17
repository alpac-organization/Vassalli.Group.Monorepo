import { useEffect, useState } from "react";
import {
   Building2Icon,
   CoinsIcon,
   FileCheck2Icon,
   FileTextIcon,
   PackageIcon,
   ReceiptTextIcon,
   ScaleIcon,
   TrendingDownIcon,
   TrendingUpIcon,
   UserIcon,
} from "lucide-react";
import {
   Badges,
   Button,
   Checkbox,
   InputText,
   Modal,
   ScrollArea,
   SectionHeader,
   Textarea,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { ModuleEnum } from "@app/core/enums/module.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { InventoryAdjustmentsServices } from "@app/modules/Inventory/infrastructure/services/inventory-adjustments-services";
import {
   InventoryAdjustmentDeductibleType,
   InventoryAdjustmentReason,
   InventoryAdjustmentStatus,
   reasonRequiresDeductible,
} from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";
import { PhysicalCountType } from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import {
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { InventoryAdjustmentRequestItem } from "@app/modules/Inventory/domain/api-contract/inventory-adjustment.types";

const adjustmentsService = new InventoryAdjustmentsServices(warehouseHttpHandler);
const ICON_CLASS = "text-slate-500 dark:text-slate-300";
const SECTION_GRID_CLASS =
   "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4";

const NUMBER_FORMATTER = new Intl.NumberFormat("es-NI", {
   minimumFractionDigits: 0,
   maximumFractionDigits: 3,
});

const formatDateTime = (value?: string | null) => {
   if (!value) return undefined;
   const date = new Date(value);
   if (Number.isNaN(date.getTime())) return undefined;
   return new Intl.DateTimeFormat("es-NI", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
   }).format(date);
};

export interface ReviewInventoryAdjustmentModalProps {
   isOpen: boolean;
   item: InventoryAdjustmentRequestItem | null;
   readOnly?: boolean;
   onClose: () => void;
   onReviewed?: (approved: boolean) => void;
   onError?: (error: unknown, fallback: string) => void;
}

export const ReviewInventoryAdjustmentModal = function ({
   isOpen,
   item,
   readOnly = false,
   onClose,
   onReviewed,
   onError,
}: ReviewInventoryAdjustmentModalProps) {
   const { companyId, moduleCode } = useUserStore();

   const [reviewComments, setReviewComments] = useState("");
   const [applyDeduction, setApplyDeduction] = useState(true);
   const [numberFortnights, setNumberFortnights] = useState("1");
   const [deductionAmount, setDeductionAmount] = useState("");
   const [isSubmitting, setIsSubmitting] = useState(false);

   useEffect(() => {
      if (isOpen && item) {
         const collaboratorChargeable =
            reasonRequiresDeductible(item.reason) &&
            item.deductible_type === "Collaborator";
         setReviewComments(item.review_comments ?? "");
         setApplyDeduction(collaboratorChargeable ? item.apply_payroll_deduction : false);
         setNumberFortnights(String(item.number_fortnights ?? 1));
         setDeductionAmount(String(item.deduction_amount ?? item.total_cost ?? 0));
      }
   }, [isOpen, item]);

   if (!item) return null;

   const isPending = item.status === "PendingReview";
   const isManagementModule = moduleCode === ModuleEnum.MANAGEMENT;
   const canReview = isPending && !readOnly && isManagementModule;
   const isCollaboratorDeductible =
      reasonRequiresDeductible(item.reason) &&
      item.deductible_type === "Collaborator";

   const statusMeta =
      resolveEnumEntry(InventoryAdjustmentStatus, item.status) ??
      InventoryAdjustmentStatus.PendingReview;
   const reasonMeta =
      resolveEnumEntry(InventoryAdjustmentReason, item.reason) ??
      InventoryAdjustmentReason.PhysicalDifference;
   const deductibleMeta = item.deductible_type
      ? resolveEnumEntry(InventoryAdjustmentDeductibleType, item.deductible_type)
      : undefined;
   const countTypeMeta =
      resolveEnumEntry(PhysicalCountType, item.count_type) ??
      PhysicalCountType.Routine;

   const formatUnits = (value?: number | null) => {
      if (value === null || value === undefined) return "—";
      const formatted = NUMBER_FORMATTER.format(value);
      return item.unit_measure ? `${formatted} ${item.unit_measure}` : formatted;
   };

   const parsedFortnights = Math.max(1, Number(numberFortnights) || 1);
   const parsedAmount = Math.max(0, Number(deductionAmount) || 0);
   const fortnightlyPreview = parsedAmount / parsedFortnights;

   const formattedCollaboratorId = item.collaborator_identification
      ? formatIdentificationNumber(item.collaborator_identification)
      : undefined;

   const handleAction = async (approve: boolean) => {
      if (!companyId || !moduleCode || isSubmitting) return;
      if (!approve && !reviewComments.trim()) return;

      setIsSubmitting(true);
      try {
         await adjustmentsService.ReviewAdjustmentRequest({
            company_id: companyId,
            module_code: moduleCode,
            adjustment_request_id: item.inventory_adjustment_request_id,
            approve,
            review_comments: reviewComments.trim() || undefined,
            apply_payroll_deduction:
               approve && isCollaboratorDeductible ? applyDeduction : undefined,
            number_fortnights:
               approve && isCollaboratorDeductible && applyDeduction
                  ? parsedFortnights
                  : undefined,
            deduction_amount:
               approve && isCollaboratorDeductible && applyDeduction
                  ? parsedAmount
                  : undefined,
         });

         onReviewed?.(approve);
         onClose();
      } catch (error) {
         onError?.(
            error,
            approve
               ? "No se pudo aprobar la solicitud de ajuste."
               : "No se pudo rechazar la solicitud de ajuste.",
         );
      } finally {
         setIsSubmitting(false);
      }
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={() => !isSubmitting && onClose()}
         variant="default"
         size="4xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <ScrollArea contentClassName="max-h-[calc(100dvh-10rem)] pb-4 pr-1">
               <div className="flex flex-col gap-5">
                  <div className="pr-10">
                     <SectionHeader
                        title={`Solicitud de ajuste · ${item.code}`}
                        subtitle="Evaluación de Gerencia para el ajuste de inventario."
                     >
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Estado:</span>
                           <Badges
                              color="info"
                              className={`${statusMeta.colorBadge} whitespace-nowrap`}
                              label={statusMeta.label}
                           />
                        </span>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Concepto:</span>
                           <Badges
                              color="info"
                              className={`${reasonMeta.colorBadge} whitespace-nowrap`}
                              label={reasonMeta.label}
                           />
                        </span>
                        {deductibleMeta && (
                           <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                              <span>Deducible:</span>
                              <Badges
                                 color="info"
                                 className={`${deductibleMeta.colorBadge} whitespace-nowrap`}
                                 label={deductibleMeta.label}
                              />
                           </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Tipo:</span>
                           <Badges
                              color="info"
                              className={`${countTypeMeta.colorBadge} whitespace-nowrap`}
                              label={countTypeMeta.label}
                           />
                        </span>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                           <span>Ajuste:</span>
                           <Badges
                              color="info"
                              className={
                                 item.is_surplus
                                    ? "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800 whitespace-nowrap"
                                    : "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 whitespace-nowrap"
                              }
                              label={
                                 item.is_surplus
                                    ? `Ajuste por entrada (+${formatUnits(item.adjustment_quantity)})`
                                    : `Ajuste por salida (-${formatUnits(item.adjustment_quantity)})`
                              }
                           />
                        </span>
                     </SectionHeader>
                  </div>

                  <SectionHeader
                     title="Información general"
                     subtitle="Detalle del producto, ubicación y responsable de la solicitud."
                     hasBorder
                  >
                     <div className="flex w-full flex-col gap-4">
                        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                           <DetailField
                              compact
                              label="Producto"
                              value={item.product_name || "—"}
                              description={item.product_code || undefined}
                              icon={<PackageIcon size={16} className={ICON_CLASS} aria-hidden />}
                           />
                           <DetailField
                              compact
                              label="Centro de costo / Sucursal"
                              value={item.cost_center_name || "—"}
                              description={item.branch_name || undefined}
                              icon={<Building2Icon size={16} className={ICON_CLASS} aria-hidden />}
                           />
                           <DetailField
                              compact
                              label="Solicitado por"
                              value={item.requested_by_name || "—"}
                              description={formatDateTime(item.created_at)}
                              avatar={
                                 item.requested_by_name
                                    ? {
                                         label: item.requested_by_name,
                                         pictureUrl: item.requested_by_picture_url || undefined,
                                      }
                                    : undefined
                              }
                              icon={
                                 item.requested_by_name ? undefined : (
                                    <UserIcon size={16} className={ICON_CLASS} aria-hidden />
                                 )
                              }
                           />
                        </div>

                        {item.justification && (
                           <div className="border-t border-slate-200/80 pt-3 dark:border-neutral-700/80">
                              <DetailField
                                 compact
                                 label="Justificación del ajuste"
                                 value={item.justification}
                                 icon={<FileTextIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                           </div>
                        )}
                     </div>
                  </SectionHeader>

                  <SectionHeader
                     title="Existencias y valoración"
                     subtitle="Comparativa entre stock de sistema, conteo físico e impacto económico."
                     hasBorder
                  >
                     <div className={SECTION_GRID_CLASS}>
                        <DetailField
                           compact
                           label="Stock sistema"
                           value={formatUnits(item.system_quantity)}
                           icon={<PackageIcon size={16} className={ICON_CLASS} aria-hidden />}
                        />
                        <DetailField
                           compact
                           label="Stock físico"
                           value={formatUnits(item.physical_quantity)}
                           icon={<ScaleIcon size={16} className={ICON_CLASS} aria-hidden />}
                        />
                        <DetailField
                           compact
                           label="Costo unitario"
                           value={formatCurrency(item.unit_cost)}
                           icon={<CoinsIcon size={16} className={ICON_CLASS} aria-hidden />}
                        />
                        <DetailField
                           compact
                           label="Impacto total"
                           value={formatCurrency(item.total_cost)}
                           icon={
                              item.is_surplus ? (
                                 <TrendingUpIcon size={16} className={ICON_CLASS} aria-hidden />
                              ) : (
                                 <TrendingDownIcon size={16} className={ICON_CLASS} aria-hidden />
                              )
                           }
                        />
                     </div>
                  </SectionHeader>

                  {isCollaboratorDeductible && (
                     <SectionHeader
                        title="Deducible a colaborador"
                        subtitle="Evaluación de deducción a nómina aplicable al colaborador responsable."
                        hasBorder
                     >
                        <div className="flex w-full flex-col gap-4">
                           <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                              <DetailField
                                 compact
                                 label="Colaborador responsable"
                                 value={item.collaborator_name || "—"}
                                 description={formattedCollaboratorId}
                                 avatar={
                                    item.collaborator_name
                                       ? {
                                            label: item.collaborator_name,
                                            pictureUrl: item.collaborator_picture_url || undefined,
                                         }
                                       : undefined
                                 }
                                 icon={
                                    item.collaborator_name ? undefined : (
                                       <UserIcon size={16} className={ICON_CLASS} aria-hidden />
                                    )
                                 }
                              />
                              {item.charge_justification && (
                                 <DetailField
                                    compact
                                    label="Justificación del cargo"
                                    value={item.charge_justification}
                                    icon={<FileTextIcon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              )}
                           </div>

                           {canReview && (
                              <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-3 dark:border-neutral-700/80">
                                 <Checkbox
                                    label="Aplicar cobro vía deducción a nómina al aprobar"
                                    checked={applyDeduction}
                                    disabled={isSubmitting}
                                    onChange={(e) => setApplyDeduction(e.target.checked)}
                                 />

                                 {applyDeduction && (
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                       <InputText
                                          label="Monto a deducir (C$)"
                                          type="number"
                                          step="0.01"
                                          min="0.01"
                                          value={deductionAmount}
                                          onChange={(e) => setDeductionAmount(e.target.value)}
                                          disabled={isSubmitting}
                                          className={inputClassName}
                                          labelClassName={labelClassName}
                                       />
                                       <InputText
                                          label="Número de quincenas"
                                          type="number"
                                          min="1"
                                          max="48"
                                          value={numberFortnights}
                                          onChange={(e) => setNumberFortnights(e.target.value)}
                                          disabled={isSubmitting}
                                          className={inputClassName}
                                          labelClassName={labelClassName}
                                       />
                                       <div className="sm:col-span-2 text-xs text-slate-600 dark:text-slate-300">
                                          Cuota quincenal estimada:{" "}
                                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                                             {formatCurrency(fortnightlyPreview)}
                                          </span>{" "}
                                          por {parsedFortnights}{" "}
                                          {parsedFortnights === 1 ? "quincena" : "quincenas"}.
                                       </div>
                                    </div>
                                 )}
                              </div>
                           )}
                        </div>
                     </SectionHeader>
                  )}

                  {canReview ? (
                     <Textarea
                        label="Comentarios de Gerencia"
                        placeholder="Comentarios de aprobación o motivo obligatorio de rechazo..."
                        value={reviewComments}
                        onChange={(e) => setReviewComments(e.target.value)}
                        maxLength={1000}
                        enableCharacterCount
                        rows={3}
                        disabled={isSubmitting}
                        className={inputClassName}
                        labelClassName={labelClassName}
                     />
                  ) : !isPending ? (
                     <SectionHeader
                        title="Resolución de Gerencia"
                        subtitle="Detalle de la evaluación y movimientos generados."
                        hasBorder
                     >
                        <div className="flex w-full flex-col gap-4">
                           <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              <DetailField
                                 compact
                                 label={item.status === "Approved" ? "Aprobado por" : "Rechazado por"}
                                 value={item.reviewed_by_name || "Gerencia"}
                                 description={formatDateTime(item.reviewed_at)}
                                 avatar={
                                    item.reviewed_by_name
                                       ? {
                                            label: item.reviewed_by_name,
                                            pictureUrl: item.reviewed_by_picture_url || undefined,
                                         }
                                       : undefined
                                 }
                                 icon={
                                    item.reviewed_by_name ? undefined : (
                                       <UserIcon size={16} className={ICON_CLASS} aria-hidden />
                                    )
                                 }
                              />
                              {item.status === "Approved" && (
                                 <DetailField
                                    compact
                                    label="Movimiento aplicado"
                                    value={item.is_surplus ? "Ajuste por entrada" : "Ajuste por salida"}
                                    description={formatUnits(item.adjustment_quantity)}
                                    icon={<FileCheck2Icon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              )}
                              {item.deduction_id && (
                                 <DetailField
                                    compact
                                    label="Deducción a nómina"
                                    value={formatCurrency(item.deduction_amount ?? 0)}
                                    description={`${item.number_fortnights ?? 1} ${(item.number_fortnights ?? 1) === 1 ? "quincena" : "quincenas"}`}
                                    icon={<ReceiptTextIcon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              )}
                           </div>

                           {item.review_comments && (
                              <div className="border-t border-slate-200/80 pt-3 dark:border-neutral-700/80">
                                 <DetailField
                                    compact
                                    label="Comentarios de Gerencia"
                                    value={item.review_comments}
                                    icon={<FileTextIcon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              </div>
                           )}
                        </div>
                     </SectionHeader>
                  ) : null}
               </div>
            </ScrollArea>

            <div className="mt-2 shrink-0 border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
               <Button
                  type="button"
                  size="giant"
                  label={canReview ? "Cancelar" : "Cerrar"}
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
               />
               {canReview && (
                  <>
                     <Button
                        type="button"
                        size="giant"
                        label="Rechazar"
                        onClick={() => void handleAction(false)}
                        disabled={isSubmitting || !reviewComments.trim()}
                        className="w-full! sm:w-auto! rounded-md! text-white! bg-red-600! dark:bg-red-800!"
                     />
                     <Button
                        type="button"
                        size="giant"
                        label="Aprobar ajuste"
                        isLoading={isSubmitting}
                        disabled={
                           isSubmitting ||
                           (isCollaboratorDeductible && applyDeduction && parsedAmount <= 0)
                        }
                        onClick={() => void handleAction(true)}
                        className="w-full! sm:w-auto! rounded-md! text-white! bg-emerald-600! dark:bg-emerald-700!"
                     />
                  </>
               )}
            </div>
         </div>
      </Modal>
   );
};
