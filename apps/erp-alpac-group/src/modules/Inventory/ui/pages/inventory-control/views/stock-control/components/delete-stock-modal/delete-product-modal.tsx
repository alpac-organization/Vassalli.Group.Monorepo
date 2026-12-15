import {
   Alert,
   Button,
   Modal,
   ScrollArea,
   SectionHeader,
} from "@alpac/design-system";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";

import {
   buttonActionClass,
   buttonCancelClass,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/access-control/components/generate-exit-modal/utils/style.exit-modal";

import type { DeleteProductModalProps } from "./delete-product-modal.types";

export const DeleteProductModal = function (props: DeleteProductModalProps) {
   const { data, isOpen, onClose, handleRequestSuccess, handleRequestError } = props;

   const { companyId, moduleCode } = useUserStore();
   const { DeleteProduct } = useProduct();

   if (!data) return null;

   const onDeleteProductHandler = async function () {
      try {
         await DeleteProduct.mutateAsync({
            company_id:  companyId,
            module_code: moduleCode,
            product_id:  data.productId,
         });

         handleRequestSuccess(`El producto "${data.name}" fue dado de baja correctamente.`);
         onClose();
      }
      catch (error) {
         handleRequestError(
            error instanceof Error
               ? error.message
               : "No se pudo dar de baja el producto. Intenta nuevamente."
         );
      }
   };

   return (
      <Modal
         size="3xl"
         variant="default"
         isOpen={isOpen}
         onClose={onClose}
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <ScrollArea
            className="min-h-0 flex-1"
            contentClassName="max-h-[calc(100dvh-10rem)] pb-4"
         >
            <div className="flex flex-col gap-5">
               <div className="pr-10">
                  <SectionHeader
                     title={`Dar de baja: ${data.name}`}
                     subtitle="Esta acción es permanente. El producto se deshabilitará del catálogo y dejará de estar disponible."
                  />
               </div>

               {data.metrics.length > 0 && (
                  <div
                     className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                  >
                     {data.metrics.map(({ label, value, highlight }) => (
                        <div
                           key={label}
                           className={`rounded-xl border p-3.5 ${
                              highlight
                                 ? "border-amber-200 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-900/20"
                                 : "border-slate-200 bg-slate-50/70 dark:border-neutral-700 dark:bg-neutral-800/60"
                           }`}
                        >
                           <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              {label}
                           </p>
                           <p
                              className={`mt-1 text-base font-semibold tabular-nums ${
                                 highlight
                                    ? "text-amber-700 dark:text-amber-300"
                                    : "text-slate-900 dark:text-slate-100"
                              }`}
                           >
                              {value}
                           </p>
                        </div>
                     ))}
                  </div>
               )}

               {data.warning && (
                  <Alert
                     type="warning"
                     title={data.warning.title}
                     message={data.warning.message}
                  />
               )}
            </div>
         </ScrollArea>

         <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 dark:border-neutral-700 sm:flex-row sm:justify-end">
            <Button
               type="button"
               size="giant"
               label="Cancelar"
               onClick={onClose}
               disabled={DeleteProduct.isPending}
               className={buttonCancelClass}
            />

            <Button
               type="button"
               size="giant"
               label="Dar de baja"
               onClick={onDeleteProductHandler}
               isLoading={DeleteProduct.isPending}
               disabled={DeleteProduct.isPending}
               className={buttonActionClass}
            />
         </footer>
      </Modal>
   );
};