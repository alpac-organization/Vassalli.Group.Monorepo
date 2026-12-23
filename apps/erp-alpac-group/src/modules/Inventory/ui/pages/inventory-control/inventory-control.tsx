
import { useEffect, useState } from "react";
import { PlusSquare } from "lucide-react";
import { Button, SectionHeader, Tabs } from "@alpac/design-system";

import { GetSectionViewsToInventoryControl } from "./inventory-control.variants";
import { CreateProductModal } from "@app/modules/product/ui/views/create-product-modal/create-product-modal";
import { useParams } from "@app/shared/hooks/useParams";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { RoleEnum } from "@app/core/enums/role.enum";
import { BreadcrumbSection } from "./views/breadcrumb-section/breadcrumb-section";

export const InventoryControl = function () {
   const [productModal, setProductModal] = useState(false);
   const { role } = useUserStore();
   const canManageOperationalProducts =
      role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER;
   const canManageSuppliers = canManageOperationalProducts;
   
   const { 
      AlertComponent,
      handleRequestError, 
      handleRequestSuccess, 
   } = useAlertState();

   const { setParam, searchParams } = useParams();

   const tabsItems = GetSectionViewsToInventoryControl(canManageSuppliers);
   const tabFromUrl = searchParams.get("tab");

   const isValidTab = tabsItems.some(
      (item) => item.id === tabFromUrl
   );
   
   const activeTab = isValidTab
      ? tabFromUrl!
      : "stock-control";

   const activeTabLabel = tabsItems.find((item) => item.id === activeTab)?.label ?? "";
   
   useEffect(() => {
      if (!isValidTab) {
         setParam("tab", "stock-control");
      }
   }, [isValidTab, setParam]);

   const handleTabChange = (tabId: string) => {
      setParam("tab", tabId);
   };

   return (
      <div className="flex flex-col gap-4">
         <BreadcrumbSection 
            currentLabel={activeTabLabel}
            onInventoryClick={() => setParam("tab", "stock-control")}
         />

         <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
               <SectionHeader
                  title="Control de Inventario"
                  subtitle="Gestiona niveles de stock, solicitudes por área y movimientos de almacén"
               />
            </div>

            {canManageOperationalProducts && (
               <div className="flex w-full shrink-0 sm:w-auto">
                  <Button
                     icon={<PlusSquare size={16} />}
                     size="giant"
                     label="Nuevo producto"
                     onClick={() => setProductModal(true)}
                     className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md!"
                  />
               </div>
            )}
         </div>

         <Tabs
            activeTab={activeTab}
            tabItems={tabsItems}
            onTabChange={handleTabChange}
         />

         {canManageOperationalProducts && (
            <CreateProductModal
               typeProductToRegister="Operational"
               isOpen={productModal}
               onClose={() => setProductModal(false)}
               onRequestError={handleRequestError}
               onRequestSuccess={handleRequestSuccess}
            />
         )}

         { AlertComponent }
      </div>
   );
};
