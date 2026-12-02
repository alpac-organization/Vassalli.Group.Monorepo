import type { TabItem } from "@alpac/design-system";
import { StockControl } from "./views/stock-control/stock-control";
import { KardexMovement } from "./views/kardex-movement/kardex-movement";
import { ProductsAndServicesControl } from "./views/products-and-services-control/products-and-services-control";
import { Supplier } from "@app/modules/purchasing/ui/pages/supplier/supplier";

export const GetSectionViewsToInventoryControl = function(canViewSuppliers = false): TabItem<string>[] {

   const tabs: TabItem<string>[] = [
      {
         id: "stock-control",
         label: "Existencias",
         render: () => <StockControl />
      },
      {
         id: "kardex-movement",
         label: "Kardex",
         render: () => <KardexMovement />
      },
      {
         id: "product-and-services",
         label: "Productos y servicios",
         render: () => <ProductsAndServicesControl />
      }      
   ];

   if (canViewSuppliers) {
      tabs.push({
         id: "suppliers",
         label: "Proveedores",
         render: () => <Supplier productUsageType="Operational" />
      });
   }

   return tabs;
}