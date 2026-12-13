import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
   Alert,
   Badges,
   Button,
   InputText,
   MetricCard,
   Modal,
   ScrollArea,
   SectionHeader,
} from "@alpac/design-system";
import {
   ArrowDownIcon,
   ArrowUpIcon,
   LandmarkIcon,
   PackageIcon,
   RulerIcon,
} from "lucide-react";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { InventoryStockStatus } from "@app/core/enums/inventory-stock-status.enum";
import { ProductStatus } from "@app/core/enums/product-status.enum";
import { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import { useInventoryStocks } from "@app/modules/Inventory/ui/hooks/useInventoryStocks";
import {
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";
import {
   buttonActionClass,
   buttonCancelClass,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/utils/style.exit-modal";
import { InventoryStockStatusColorBadges } from "../../stock-control.variants";
import {
   parseStockInput,
   validateMaximumStock,
   validateMinimumStock,
} from "./edit-stock-modal.rules";

import type { KeyboardEvent } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { InventoryStockStatusEnum } from "@app/core/enums/inventory-stock-status.enum";
import type { EditStockModalProps } from "./edit-stock-modal.types";

const BLOCKED_NUMBER_KEYS = new Set(["e", "E", "+"]);
const ICON_CLASS = "text-slate-500 dark:text-slate-300";
const CATEGORY_BADGE_COLOR =
   "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800";
const CODE_BADGE_COLOR =
   "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700";
const USAGE_BADGE_COLOR =
   "bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800";

const NUMBER_FORMATTER = new Intl.NumberFormat("es-NI", {
   minimumFractionDigits: 0,
   maximumFractionDigits: 2,
});

interface EditStockFormValues {
   minimum_stock: string;
   maximum_stock: string;
}

interface PendingStockUpdate {
   minimum_stock?: number;
   maximum_stock?: number;
}

const preventScientificKeys = (event: KeyboardEvent<HTMLInputElement>) => {
   if (BLOCKED_NUMBER_KEYS.has(event.key)) {
      event.preventDefault();
   }
};

export const EditStockModal = function (props: EditStockModalProps) {
   const {
      isOpen = false,
      onClose = () => {},
      stockSelected,
      handleRequestSuccess,
      handleRequestError,
   } = props;

   const { companyId, moduleCode } = useUserStore();
   const { getMappedError } = useMappedError();
   const { PatchInventoryStock } = useInventoryStocks({});
   const [submitError, setSubmitError] = useState<string | null>(null);
   const [pendingUpdate, setPendingUpdate] = useState<PendingStockUpdate | null>(
      null,
   );
   const formRef = useRef<HTMLFormElement | null>(null);

   const {
      control,
      register,
      handleSubmit,
      getValues,
      formState: { errors, isValid },
   } = useForm<EditStockFormValues>({
      mode: "all",
      reValidateMode: "onChange",
      defaultValues: {
         minimum_stock:
            stockSelected?.minimum_stock !== undefined &&
            stockSelected?.minimum_stock !== null
               ? String(stockSelected.minimum_stock)
               : "",
         maximum_stock:
            stockSelected?.maximum_stock && stockSelected.maximum_stock > 0
               ? String(stockSelected.maximum_stock)
               : "",
      },
   });

   const watchedMinimum = useWatch({ control, name: "minimum_stock" });
   const watchedMaximum = useWatch({ control, name: "maximum_stock" });

   const hasChanges = useMemo(() => {
      if (!stockSelected) return false;
      const parsedMin = parseStockInput(watchedMinimum);
      const parsedMax = parseStockInput(watchedMaximum);
      const initialMax =
         stockSelected.maximum_stock > 0 ? stockSelected.maximum_stock : undefined;
      const minChanged =
         parsedMin !== undefined &&
         !Number.isNaN(parsedMin) &&
         parsedMin !== stockSelected.minimum_stock;
      const maxChanged =
         parsedMax !== initialMax && !(parsedMax !== undefined && Number.isNaN(parsedMax));
      return minChanged || maxChanged;
   }, [stockSelected, watchedMinimum, watchedMaximum]);

   const product = stockSelected?.product_information ?? null;
   const costCenter = stockSelected?.cost_center_information ?? null;
   const unit = stockSelected?.unit_measure_information ?? null;

   const isOperational =
      product?.product_usage_type === ProductUsageType.Operational.stringValue;
   const isActive =
      !product?.product_status ||
      product.product_status === ProductStatus.Active.stringValue;
   const canEditProduct = Boolean(stockSelected && isOperational && isActive);

   const usageTypeLabel = useMemo(() => {
      if (!product?.product_usage_type) return "—";
      const match = Object.values(ProductUsageType).find(
         (entry) => entry.stringValue === product.product_usage_type,
      );
      return match?.label ?? product.product_usage_type;
   }, [product?.product_usage_type]);

   const restrictionMessage = useMemo(() => {
      if (!product) return null;

      if (!isOperational) {
         return "Solo se pueden editar los niveles de stock de productos operacionales.";
      }

      if (!isActive) {
         const statusLabel = product.product_status
            ? (ProductStatus[product.product_status]?.label ?? product.product_status)
            : "No activo";
         return `Este producto tiene estado "${statusLabel}". Solo se pueden editar los niveles de stock de productos activos.`;
      }

      return null;
   }, [product, isOperational, isActive]);

   const projectedStatus = useMemo<InventoryStockStatusEnum | null>(() => {
      if (!stockSelected) return null;

      const parsedMin = parseStockInput(watchedMinimum);
      const effectiveMin =
         parsedMin !== undefined && !Number.isNaN(parsedMin) && parsedMin >= 0
            ? parsedMin
            : stockSelected.minimum_stock;

      if (stockSelected.available_quantity <= 0) return "Empty";
      if (stockSelected.available_quantity <= effectiveMin) return "LowBalance";
      return "Stable";
   }, [stockSelected, watchedMinimum]);

   const isConfirmOpen = Boolean(pendingUpdate);

   const handleConfirmSave = useCallback(async () => {
      if (!pendingUpdate || !stockSelected || !product) return;

      try {
         setSubmitError(null);

         await PatchInventoryStock.mutateAsync({
            company_id: companyId,
            module_code: moduleCode,
            inventory_stock_id: stockSelected.product_stock_id,
            ...(pendingUpdate.minimum_stock !== undefined
               ? { minimum_stock: pendingUpdate.minimum_stock }
               : {}),
            ...(pendingUpdate.maximum_stock !== undefined
               ? { maximum_stock: pendingUpdate.maximum_stock }
               : {}),
         });

         setPendingUpdate(null);
         handleRequestSuccess?.(
            `Los niveles de stock de "${product.product_name}" fueron actualizados correctamente.`,
         );
         onClose();
      } catch (error) {
         const mapped = getMappedError(error as ApiErrorResponse);
         setPendingUpdate(null);
         setSubmitError(mapped.description);
         handleRequestError?.(mapped.description);
      }
   }, [
      PatchInventoryStock,
      companyId,
      getMappedError,
      handleRequestError,
      handleRequestSuccess,
      moduleCode,
      onClose,
      pendingUpdate,
      product,
      stockSelected,
   ]);

   const isSaveDisabled =
      !canEditProduct ||
      !hasChanges ||
      !isValid ||
      PatchInventoryStock.isPending;

   useEffect(() => {
      if (!isOpen || PatchInventoryStock.isPending) return;
      if (!isConfirmOpen && isSaveDisabled) return;

      const handleKeyDown = (event: globalThis.KeyboardEvent) => {
         if (event.altKey || event.shiftKey) return;
         if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            if (isConfirmOpen) {
               void handleConfirmSave();
               return;
            }
            formRef.current?.requestSubmit();
         }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [
      isOpen,
      PatchInventoryStock.isPending,
      isConfirmOpen,
      isSaveDisabled,
      handleConfirmSave,
   ]);

   if (!stockSelected || !product) return null;

   const formatWithUnit = (value?: number | null) => {
      if (value === null || value === undefined) return "—";
      const formatted = NUMBER_FORMATTER.format(value);
      return unit?.name
         ? `${formatted} ${unit.name}`
         : unit?.symbol
           ? `${formatted} ${unit.symbol}`
           : formatted;
   };

   const handleClose = () => {
      if (PatchInventoryStock.isPending) return;
      setPendingUpdate(null);
      onClose();
   };

   const onSubmit = (values: EditStockFormValues) => {
      if (!canEditProduct) {
         setSubmitError(
            restrictionMessage ??
               "Solo se pueden editar los niveles de stock de productos operacionales y activos.",
         );
         return;
      }

      const minimumStock = parseStockInput(values.minimum_stock);
      const maximumStock = parseStockInput(values.maximum_stock);

      if (minimumStock === undefined && maximumStock === undefined) {
         setSubmitError("Debe proporcionar al menos el stock mínimo o el stock máximo.");
         return;
      }

      setSubmitError(null);
      setPendingUpdate({
         minimum_stock: minimumStock,
         maximum_stock: maximumStock,
      });
   };

   return (
      <>
         <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="5xl"
            variant="default"
            panelClassName="flex h-[min(calc(100dvh-2rem),46rem)] max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
            contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
         >
            <form
               ref={formRef}
               noValidate
               onSubmit={handleSubmit(onSubmit)}
               className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
               <ScrollArea contentClassName="pb-4">
                  <div className="flex flex-col gap-5">
                     <div className="pr-10">
                        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-neutral-700">
                           <div className="flex flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                 <h3 className="m-0! text-lg font-semibold text-slate-900 dark:text-white">
                                    Editar stock: {product.product_name}
                                 </h3>
                                 {projectedStatus ? (
                                    <Badges
                                       label={
                                          InventoryStockStatus[projectedStatus]?.label ??
                                          projectedStatus
                                       }
                                       color={InventoryStockStatusColorBadges[projectedStatus]}
                                       className="whitespace-nowrap"
                                    />
                                 ) : null}
                              </div>
                              <p className="m-0 text-sm text-slate-500 dark:text-slate-300">
                                 {product.description?.trim() ||
                                    "Edita los niveles de stock para tener controlados los niveles mínimos y máximos del producto."}
                              </p>
                           </div>

                           <div className="flex flex-wrap items-center gap-3">
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                 <span>Código:</span>
                                 <Badges
                                    label={product.product_code}
                                    color={CODE_BADGE_COLOR}
                                    className="whitespace-nowrap"
                                 />
                              </span>

                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                 <span>Tipo de producto:</span>
                                 <Badges
                                    label={usageTypeLabel}
                                    color={USAGE_BADGE_COLOR}
                                    className="whitespace-nowrap"
                                 />
                              </span>

                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                 <span>Categoría:</span>
                                 <Badges
                                    label={product.category_information.name}
                                    color={CATEGORY_BADGE_COLOR}
                                    className="whitespace-nowrap"
                                 />
                              </span>

                              {product.product_status && ProductStatus[product.product_status] ? (
                                 <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                                    <span>Estado del producto:</span>
                                    <Badges
                                       label={ProductStatus[product.product_status].label}
                                       color={ProductStatus[product.product_status].colorBadge}
                                       className="whitespace-nowrap"
                                    />
                                 </span>
                              ) : null}
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <MetricCard
                           size="compact"
                           title="Disponible actual"
                           value={formatWithUnit(stockSelected.available_quantity)}
                           icon={<PackageIcon size={14} />}
                           themeClass="bg-sky-500"
                        />
                        <MetricCard
                           size="compact"
                           title="Stock mínimo actual"
                           value={formatWithUnit(stockSelected.minimum_stock)}
                           icon={<ArrowDownIcon size={14} />}
                           themeClass="bg-amber-500"
                        />
                        <MetricCard
                           size="compact"
                           title="Stock máximo actual"
                           value={
                              stockSelected.maximum_stock > 0
                                 ? formatWithUnit(stockSelected.maximum_stock)
                                 : "—"
                           }
                           icon={<ArrowUpIcon size={14} />}
                           themeClass="bg-emerald-500"
                        />
                     </div>

                     <div className="flex flex-col gap-3">
                        <SectionHeader
                           title="Información general del producto"
                           subtitle="Centro de costo y unidad de medida asignados al producto."
                        />

                        <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
                           <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                              <DetailField
                                 label="Centro de costo"
                                 value={costCenter?.cost_center_name ?? "—"}
                                 icon={<LandmarkIcon size={18} className={ICON_CLASS} aria-hidden />}
                              />

                              <DetailField
                                 label="Unidad de medida"
                                 value={unit?.name ?? "—"}
                                 icon={<RulerIcon size={18} className={ICON_CLASS} aria-hidden />}
                              />
                           </div>
                        </div>
                     </div>

                     {restrictionMessage ? (
                        <Alert
                           type="warning"
                           title="Edición restringida"
                           message={restrictionMessage}
                        />
                     ) : null}

                     <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <InputText
                           label="Stock mínimo"
                           type="number"
                           step="0.01"
                           inputMode="decimal"
                           placeholder="Ej: 10"
                           isRequired
                           suffix={unit?.name ?? unit?.symbol}
                           error={errors.minimum_stock?.message}
                           errorVariant="text"
                           aria-invalid={Boolean(errors.minimum_stock)}
                           onKeyDown={preventScientificKeys}
                           className={inputClassName}
                           labelClassName={labelClassName}
                           disabled={!canEditProduct || PatchInventoryStock.isPending}
                           {...register("minimum_stock", {
                              deps: ["maximum_stock"],
                              onChange: () => setSubmitError(null),
                              validate: validateMinimumStock,
                           })}
                        />

                        <InputText
                           label="Stock máximo"
                           type="number"
                           step="0.01"
                           inputMode="decimal"
                           placeholder="Ej: 100"
                           suffix={unit?.name ?? unit?.symbol}
                           error={errors.maximum_stock?.message}
                           errorVariant="text"
                           aria-invalid={Boolean(errors.maximum_stock)}
                           onKeyDown={preventScientificKeys}
                           className={inputClassName}
                           labelClassName={labelClassName}
                           disabled={!canEditProduct || PatchInventoryStock.isPending}
                           {...register("maximum_stock", {
                              deps: ["minimum_stock"],
                              onChange: () => setSubmitError(null),
                              validate: (value) =>
                                 validateMaximumStock({
                                    value,
                                    minimumStockInput: getValues("minimum_stock"),
                                    currentMinimumStock: stockSelected.minimum_stock,
                                    currentMaximumStock: stockSelected.maximum_stock,
                                 }),
                           })}
                        />
                     </div>

                     {submitError ? (
                        <Alert
                           type="error"
                           title="No se pudo actualizar"
                           message={submitError}
                        />
                     ) : null}
                  </div>
               </ScrollArea>

               <footer className="mt-3 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
                  <Button
                     type="button"
                     size="giant"
                     label="Cancelar"
                     onClick={handleClose}
                     disabled={PatchInventoryStock.isPending}
                     className={`${buttonCancelClass} h-11! px-6!`}
                  />

                  <Button
                     type="submit"
                     size="giant"
                     label="Guardar cambios · Ctrl+Enter"
                     isLoading={PatchInventoryStock.isPending}
                     disabled={isSaveDisabled}
                     className={`${buttonActionClass} h-11! px-6!`}
                  />
               </footer>
            </form>
         </Modal>

         <Modal
            isOpen={isConfirmOpen}
            onClose={() => {
               if (!PatchInventoryStock.isPending) setPendingUpdate(null);
            }}
            size="lg"
            variant="default"
            panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
         >
            <div className="flex flex-col gap-4">
               <div className="pr-10">
                  <SectionHeader
                     title="Confirmar actualización de stock"
                     subtitle={`¿Deseas aplicar los nuevos niveles de stock para ${product.product_name}?`}
                  />
               </div>

               <Alert
                  type="warning"
                  title="Alertas de stock"
                  message="Recibirás una alerta automática cuando las existencias de este producto estén por debajo del stock mínimo configurado."
               />

               <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2 dark:border-neutral-600">
                  <div className="flex flex-col gap-0.5">
                     <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Nuevo stock mínimo
                     </span>
                     <span className="text-base font-semibold text-slate-900 dark:text-white">
                        {pendingUpdate?.minimum_stock !== undefined
                           ? formatWithUnit(pendingUpdate.minimum_stock)
                           : formatWithUnit(stockSelected.minimum_stock)}
                     </span>
                  </div>

                  <div className="flex flex-col gap-0.5">
                     <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Nuevo stock máximo
                     </span>
                     <span className="text-base font-semibold text-slate-900 dark:text-white">
                        {pendingUpdate?.maximum_stock !== undefined
                           ? formatWithUnit(pendingUpdate.maximum_stock)
                           : stockSelected.maximum_stock > 0
                             ? formatWithUnit(stockSelected.maximum_stock)
                             : "—"}
                     </span>
                  </div>
               </div>

               <footer className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
                  <Button
                     type="button"
                     size="giant"
                     label="Cancelar"
                     onClick={() => setPendingUpdate(null)}
                     disabled={PatchInventoryStock.isPending}
                     className={`${buttonCancelClass} h-11! px-6!`}
                  />

                  <Button
                     type="button"
                     size="giant"
                     label="Confirmar cambios · Ctrl+Enter"
                     onClick={() => void handleConfirmSave()}
                     isLoading={PatchInventoryStock.isPending}
                     disabled={PatchInventoryStock.isPending}
                     className={`${buttonActionClass} h-11! px-6!`}
                  />
               </footer>
            </div>
         </Modal>
      </>
   );
};
