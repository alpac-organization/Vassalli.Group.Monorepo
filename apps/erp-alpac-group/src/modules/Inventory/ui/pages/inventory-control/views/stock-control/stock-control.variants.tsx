import { InventoryStockStatus } from "@app/core/enums/inventory-stock-status.enum"
import { Badges, ContextMenu, InputText } from "@alpac/design-system"
import { contextMenuButton } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles"

import type { ContextMenuItem, Option, TableColumn } from "@alpac/design-system"
import type { InventoryStockData } from "@app/modules/Inventory/domain/api-contract/responses/inventory-stocks.response"
import type { InventoryStockStatusEnum } from "@app/core/enums/inventory-stock-status.enum"
import type { GetProductCategoryResponse } from "@app/modules/product/domain/ApiContract/Responses/product-category/get-product-category.response"
import type { ContextMenuItemsProps, InventoryStocksColumnsToTableProps, StockControlFilters } from "./stock-control.types"
import type { GetCostCentersResponse } from "@app/modules/admin/domain/ApiContract/responses/cost-centers/get-cost-centers.response"
import type { GetBranchesResponse } from "@app/modules/auth/domain/ApiContract/Responses/get-branches.response"

export const GetInventoryStocksColumnsToTable = function(props: InventoryStocksColumnsToTableProps): TableColumn<InventoryStockData>[]{
   //Opciones de menu de item row
   const { ActionsMenuContext } = props;

   const {
      onEditStock = () => {},
      onDeleteInventoryStock = () => {},
      onManageSuppliers = () => {},
      canManageSuppliers = false
   } = ActionsMenuContext;

   return [
      {
         key: "product_code",
         label: "Codigo",
         render(item){
            return <span>{item.product_information.product_code}</span>
         }
      },
      {
         key: "product_name",
         label: "Producto",
         render(item){
            return <span>{item.product_information.product_name}</span>
         }
      },
      {
         key: "category_name",
         label: "Categoria",
         render(item){
            return (
               <Badges
                  color="info"
                  className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                  label={item.product_information.category_information.name}
               />
            )
         }
      },
      {
         key: "unit",
         label: "Unidad Medida",
         render(item){
            return (
               <Badges
                  color="info"
                  className="bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                  label={item.unit_measure_information.name}
               />
            )
         }
      },
      {
         key: "available_quantity",
         label: "Cantidad Disponible",
         render(item){
            return <span>{item.available_quantity}</span>
         }
      },
      {
         key: "minimum_stock",
         label: "Stock Minimo",
         render(item){
            return (
               <InputText
                  readOnly
                  disabled
                  value={item.minimum_stock}
                  className="bg-transparent! w-[130px]! border-slate-600!"
               />
            )
         }
      },
      {
         key: "maximum_stock",
         label: "Stock Maximo",
         render(item){
            return (
               <InputText
                  readOnly
                  disabled
                  value={item.maximum_stock}
                  className="bg-transparent! w-[130px]! border-slate-600!"
               />
            )
         }
      },
      {
         key: "cost_center_name",
         label: "Centro Costo",
         render(item){
            return <span>{item.cost_center_information.cost_center_name}</span>
         }
      },
      {
         key: "status",
         label: "Estado",
         render(item){
            return (
               <Badges
                  color="info"
                  className={InventoryStockStatusColorBadges[item.status]}
                  label={InventoryStockStatus[item.status]?.label ?? ""}
               />
            )
         }
      },
      {
         key: "cost",
         label: "Costo Promedio",
         render(item){
            return (
               <span> C$ { item.weighted_average_cost }</span>
            )
         }
      },
      {
         key: "options",
         label: "Opciones",
         render(item){
            const contextMenuItems = GetContextMenuItems({
               item,
               onEditStock,
               onDeleteInventoryStock,
               onManageSuppliers,
               canManageSuppliers
            });

            return (
               <ContextMenu
                  triggerClassName={contextMenuButton}
                  items={contextMenuItems}
                  openUpOnMobile
               />
            )
         }
      }
   ]
}

const GetContextMenuItems = function(props: ContextMenuItemsProps): ContextMenuItem[] {
   const {
      item,
      onEditStock = () => {},
      onDeleteInventoryStock = () => {},
      onManageSuppliers = () => {},
      canManageSuppliers = false
   } = props;

   const isOperational = item.product_information.product_usage_type === "Operational";
   const isActive =
      !item.product_information.product_status ||
      item.product_information.product_status === "Active";
   const canEditStock = isOperational && isActive;

   return [
      {
         label: "Editar Stock",
         disabled: !canEditStock,
         onClick(){
            if (!canEditStock) return;
            onEditStock(item);
         }
      },
      ...(canManageSuppliers
         ? [{
            label: "Proveedores del producto",
            onClick(){
               onManageSuppliers(item);
            }
         }]
         : []
      ),
      {
         label: "Sacar del Inventario",
         onClick(){
            onDeleteInventoryStock(item);
         }
      }
   ]
}

export const InventoryStockStatusColorBadges: Record<InventoryStockStatusEnum, string> = {
   Empty:    "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
   LowBalance: "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
   Stable:   "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800"
}

//Valores iniciales
export const DEFAULT_STOCK_FILTERS: StockControlFilters = {
   product_code: "",
   category_id:  "",
   product_name: "",
   usage_type:   "",
   page_number:  0,
   page_size:    5
}

export const GetProductCategoryOptions = function(data: GetProductCategoryResponse[]): Option[] {
   return data?.map(category =>  {
      return {
         label: category.name,
         value: category.category_id,
         disabled: false
      }
   });
}

export const GetCostCenterOptions = function(data: GetCostCentersResponse[]): Option[]{
   return data?.map(costCenter => {
      return {
         label: costCenter.cost_center_name,
         value: costCenter.cost_center_id,
      }
   })
}

export const GetBranchesOptions = function(data: GetBranchesResponse[]): Option[]{
   return data?.map(branch => {
      return {
         label: branch.branch_name,
         value: branch.branch_id,
      }
   })
}
