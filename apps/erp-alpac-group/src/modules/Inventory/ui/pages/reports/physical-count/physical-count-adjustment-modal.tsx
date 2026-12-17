import { useEffect, useState } from "react";
import {
   CoinsIcon,
   PackageIcon,
   ScaleIcon,
   SearchIcon,
   TrendingDownIcon,
   TrendingUpIcon,
   UserIcon,
   XIcon,
} from "lucide-react";
import {
   Badges,
   Button,
   Dropdown,
   Modal,
   ScrollArea,
   SectionHeader,
   Textarea,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import { SelectCollaboratorModal } from "@app/shared/components/modals/select-collaborator-modal/select-collaborator-modal";
import { InventoryAdjustmentsServices } from "@app/modules/Inventory/infrastructure/services/inventory-adjustments-services";
import {
   INVENTORY_ADJUSTMENT_DEDUCTIBLE_OPTIONS,
   INVENTORY_ADJUSTMENT_REASON_OPTIONS,
   reasonRequiresDeductible,
   type InventoryAdjustmentDeductibleTypeEnum,
   type InventoryAdjustmentReasonEnum,
} from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";
import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { GetCollaboratorProfileDetailsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborator-profile.response";
import type { PhysicalCountLine } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const adjustmentsService = new InventoryAdjustmentsServices(warehouseHttpHandler);

const MAX_LENGTH = 1000;
const ICON_CLASS = "text-slate-500 dark:text-slate-300";
const SECTION_GRID_CLASS =
   "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4";

const NUMBER_FORMATTER = new Intl.NumberFormat("es-NI", {
   minimumFractionDigits: 0,
   maximumFractionDigits: 3,
});

export interface PhysicalCountAdjustmentModalProps {
   isOpen: boolean;
   physicalCountId: string;
   line: PhysicalCountLine | null;
   onClose: () => void;
   onCreated: (code: string) => void;
   onError: (error: unknown, fallback: string) => void;
}

export const PhysicalCountAdjustmentModal = function ({
   isOpen,
   physicalCountId,
   line,
   onClose,
   onCreated,
   onError,
}: PhysicalCountAdjustmentModalProps) {
   const { companyId, moduleCode } = useUserStore();

   const difference = line?.difference ?? 0;
   const isSurplus = difference > 0;
   const adjustmentQty = Math.abs(difference);
   const unitCost = line?.unit_cost ?? 0;
   const estimatedCost = adjustmentQty * unitCost;

   const [reason, setReason] = useState<InventoryAdjustmentReasonEnum | "">("");
   const [deductibleType, setDeductibleType] =
      useState<InventoryAdjustmentDeductibleTypeEnum | "">("");
   const [justification, setJustification] = useState("");
   const [selectedCollaborator, setSelectedCollaborator] =
      useState<GetCollaboratorProfileDetailsResponse | null>(null);
   const [isCollaboratorModalOpen, setIsCollaboratorModalOpen] = useState(false);
   const [chargeJustification, setChargeJustification] = useState("");
   const [isSubmitting, setIsSubmitting] = useState(false);

   useEffect(() => {
      if (isOpen && line) {
         setReason("");
         setDeductibleType("");
         setJustification("");
         setSelectedCollaborator(null);
         setIsCollaboratorModalOpen(false);
         setChargeJustification("");
      }
   }, [isOpen, line]);

   const requiresDeductible = reasonRequiresDeductible(reason);
   const isCollaboratorDeductible =
      requiresDeductible && deductibleType === "Collaborator";

   const canSubmit =
      Boolean(line) &&
      Boolean(reason) &&
      justification.trim().length > 0 &&
      (!requiresDeductible || Boolean(deductibleType)) &&
      (!isCollaboratorDeductible ||
         (Boolean(selectedCollaborator?.collaborator_id) &&
            chargeJustification.trim().length > 0));

   const handleReasonChange = (value: unknown) => {
      const next = (value ? String(value) : "") as InventoryAdjustmentReasonEnum | "";
      setReason(next);
      if (!reasonRequiresDeductible(next)) {
         setDeductibleType("");
         setSelectedCollaborator(null);
         setChargeJustification("");
      }
   };

   const handleDeductibleChange = (value: unknown) => {
      const next = (value ? String(value) : "") as
         | InventoryAdjustmentDeductibleTypeEnum
         | "";
      setDeductibleType(next);
      if (next !== "Collaborator") {
         setSelectedCollaborator(null);
         setChargeJustification("");
      }
   };

   const handleSubmit = async (event: React.FormEvent) => {
      event.preventDefault();
      if (!line || !reason || !companyId || !moduleCode || !canSubmit || isSubmitting) return;

      setIsSubmitting(true);
      try {
         const response = await adjustmentsService.CreateAdjustmentRequest({
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id: physicalCountId,
            physical_count_line_id: line.physical_count_line_id,
            reason,
            deductible_type: requiresDeductible
               ? (deductibleType as InventoryAdjustmentDeductibleTypeEnum)
               : null,
            justification: justification.trim(),
            collaborator_id: isCollaboratorDeductible
               ? (selectedCollaborator?.collaborator_id ?? null)
               : null,
            charge_justification: isCollaboratorDeductible
               ? chargeJustification.trim()
               : null,
         });

         onCreated(response.code);
         onClose();
      } catch (error) {
         onError(error, "No se pudo crear la solicitud de ajuste de inventario.");
      } finally {
         setIsSubmitting(false);
      }
   };

   const formatUnits = (value?: number | null) => {
      if (value === null || value === undefined) return "—";
      const formatted = NUMBER_FORMATTER.format(value);
      return line?.unit_measure ? `${formatted} ${line.unit_measure}` : formatted;
   };

   const selectedCollaboratorName = selectedCollaborator?.full_name ?? "";

   return (
      <>
         <Modal
            isOpen={isOpen}
            onClose={() => !isSubmitting && onClose()}
            variant="default"
            size="4xl"
            panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
            contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
         >
            <form
               onSubmit={(e) => void handleSubmit(e)}
               className="flex min-h-0 flex-1 flex-col overflow-hidden"
               noValidate
            >
               <ScrollArea contentClassName="max-h-[calc(100dvh-10rem)] pb-4 pr-1">
                  <div className="flex flex-col gap-5">
                     <div className="pr-10">
                        <SectionHeader
                           title="Solicitar ajuste de inventario"
                           subtitle="La solicitud será enviada a Gerencia para su evaluación y aprobación."
                        >
                           {line?.product_code && (
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                 <span>Código del producto:</span>
                                 <Badges
                                    color="info"
                                    className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono whitespace-nowrap"
                                    label={line.product_code.toUpperCase()}
                                 />
                              </span>
                           )}
                           {line && (
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                 <span>Diferencia:</span>
                                 <Badges
                                    color="info"
                                    className={
                                       isSurplus
                                          ? "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800 whitespace-nowrap"
                                          : "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 whitespace-nowrap"
                                    }
                                    label={
                                       isSurplus
                                          ? `Ajuste por entrada (+${formatUnits(adjustmentQty)})`
                                          : `Ajuste por salida (-${formatUnits(adjustmentQty)})`
                                    }
                                 />
                              </span>
                           )}
                        </SectionHeader>
                     </div>

                     {line && (
                        <SectionHeader
                           title="Información del producto"
                           subtitle={line.product_name || "Detalle de existencias y valoración del producto."}
                           hasBorder
                        >
                           <div className={SECTION_GRID_CLASS}>
                              <DetailField
                                 compact
                                 label="Stock sistema"
                                 value={formatUnits(line.system_stock)}
                                 icon={<PackageIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Stock físico"
                                 value={formatUnits(line.physical_stock)}
                                 icon={<ScaleIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Costo unitario"
                                 value={formatCurrency(unitCost)}
                                 icon={<CoinsIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Impacto estimado"
                                 value={formatCurrency(estimatedCost)}
                                 icon={
                                    isSurplus ? (
                                       <TrendingUpIcon size={16} className={ICON_CLASS} aria-hidden />
                                    ) : (
                                       <TrendingDownIcon size={16} className={ICON_CLASS} aria-hidden />
                                    )
                                 }
                              />
                           </div>
                        </SectionHeader>
                     )}

                     <div className="flex w-full flex-col gap-4">
                        <div className={`grid w-full grid-cols-1 gap-4 ${requiresDeductible ? "sm:grid-cols-2" : ""}`}>
                           <Dropdown
                              label="Concepto del ajuste"
                              placeholder="Selecciona un concepto"
                              isRequired
                              value={reason}
                              options={INVENTORY_ADJUSTMENT_REASON_OPTIONS}
                              onChange={handleReasonChange}
                              appearance="dark"
                              disabled={isSubmitting}
                              className={dropdownClassName}
                              labelClassName={labelClassName}
                           />

                           {requiresDeductible && (
                              <Dropdown
                                 label="Tipo de deducible"
                                 placeholder="Selecciona a quién aplica"
                                 isRequired
                                 value={deductibleType}
                                 options={INVENTORY_ADJUSTMENT_DEDUCTIBLE_OPTIONS}
                                 onChange={handleDeductibleChange}
                                 appearance="dark"
                                 disabled={isSubmitting}
                                 className={dropdownClassName}
                                 labelClassName={labelClassName}
                              />
                           )}
                        </div>

                        <Textarea
                           label="Justificación del ajuste"
                           placeholder="Describe el motivo de la diferencia encontrada en el levantamiento físico..."
                           isRequired
                           value={justification}
                           onChange={(e) => setJustification(e.target.value)}
                           maxLength={MAX_LENGTH}
                           enableCharacterCount
                           rows={3}
                           disabled={isSubmitting}
                           className={inputClassName}
                           labelClassName={labelClassName}
                        />
                     </div>

                     {isCollaboratorDeductible && (
                        <div className="flex w-full flex-col gap-4 border-t border-slate-200 pt-4 dark:border-neutral-700">
                           <div className="flex flex-col gap-2">
                              <span className={`text-sm font-medium ${labelClassName}`}>
                                 Colaborador responsable{" "}
                                 <span className="text-red-500">*</span>
                              </span>

                              {selectedCollaborator ? (
                                 <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-neutral-700 dark:bg-neutral-800/60">
                                    <div className="flex items-center gap-3 min-w-0">
                                       <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-alpac-primary-500/15 text-alpac-primary-600 dark:text-alpac-primary-400">
                                          <UserIcon size={16} />
                                       </div>
                                       <div className="flex flex-col min-w-0">
                                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                             {selectedCollaboratorName}
                                          </span>
                                          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                             {[
                                                selectedCollaborator.collaborator_code,
                                                selectedCollaborator.personal_information?.identification_number
                                                   ? formatIdentificationNumber(
                                                        selectedCollaborator.personal_information
                                                           .identification_number,
                                                     )
                                                   : null,
                                             ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                          </span>
                                       </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                       <Button
                                          type="button"
                                          size="small"
                                          label="Cambiar"
                                          icon={<SearchIcon size={14} />}
                                          onClick={() => setIsCollaboratorModalOpen(true)}
                                          disabled={isSubmitting}
                                          className="rounded-md! text-xs! border! border-slate-300! bg-white! text-slate-700! dark:border-slate-600! dark:bg-transparent! dark:text-slate-200!"
                                       />
                                       <button
                                          type="button"
                                          onClick={() => setSelectedCollaborator(null)}
                                          disabled={isSubmitting}
                                          aria-label="Quitar colaborador"
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:border-neutral-600 dark:text-slate-400 dark:hover:bg-neutral-700 dark:hover:text-slate-200 cursor-pointer"
                                       >
                                          <XIcon size={14} />
                                       </button>
                                    </div>
                                 </div>
                              ) : (
                                 <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-4 py-3 dark:border-neutral-600 dark:bg-neutral-800/30">
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                       Ningún colaborador seleccionado. Busca por número de cédula.
                                    </span>
                                    <Button
                                       type="button"
                                       size="small"
                                       label="Buscar colaborador"
                                       icon={<SearchIcon size={14} />}
                                       onClick={() => setIsCollaboratorModalOpen(true)}
                                       disabled={isSubmitting}
                                       className="rounded-md! text-xs! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                                    />
                                 </div>
                              )}
                           </div>

                           <Textarea
                              label="Justificación del cargo al colaborador"
                              placeholder="Indica por qué corresponde aplicar la deducción por pérdida o daño a este colaborador..."
                              isRequired
                              value={chargeJustification}
                              onChange={(e) => setChargeJustification(e.target.value)}
                              maxLength={MAX_LENGTH}
                              enableCharacterCount
                              rows={3}
                              disabled={isSubmitting}
                              className={inputClassName}
                              labelClassName={labelClassName}
                           />
                        </div>
                     )}
                  </div>
               </ScrollArea>

               <div className="mt-2 shrink-0 border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
                  <Button
                     type="button"
                     size="giant"
                     label="Cancelar"
                     onClick={onClose}
                     disabled={isSubmitting}
                     className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
                  />
                  <Button
                     type="submit"
                     size="giant"
                     label="Enviar a Gerencia"
                     isLoading={isSubmitting}
                     disabled={!canSubmit || isSubmitting}
                     className="w-full! sm:w-auto! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  />
               </div>
            </form>
         </Modal>

         <SelectCollaboratorModal
            isOpen={isCollaboratorModalOpen}
            onClose={() => setIsCollaboratorModalOpen(false)}
            onSelect={(col) => setSelectedCollaborator(col)}
            selectedCollaboratorId={selectedCollaborator?.collaborator_id ?? null}
         />
      </>
   );
};
