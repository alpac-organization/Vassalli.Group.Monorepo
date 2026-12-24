import { Badges, Checkbox, RadioButton, type TableColumn } from "@alpac/design-system";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";
import type { InventoryStockSelectionType } from "./select-inventory-stock-modal.types";

export const SELECT_INVENTORY_STOCK_PAGE_SIZE = 5;

export function resolveInventoryStockBadge(stock: InventoryStockDto) {
   if (stock.available_quantity <= 0) {
      return {
         label: "Sin existencias",
         className:
            "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
      };
   }

   if (stock.minimum_stock > 0 && stock.available_quantity < stock.minimum_stock) {
      return {
         label: "Bajo stock",
         className:
            "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
      };
   }

   if (
      stock.maximum_stock != null &&
      stock.maximum_stock > 0 &&
      stock.available_quantity > stock.maximum_stock
   ) {
      return {
         label: "Sobre stock",
         className:
            "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800",
      };
   }

   return {
      label: "Normal",
      className:
         "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
   };
}

export const filterInventoryStocksLocally = (
   stocks: InventoryStockDto[],
   searchTerm: string,
   excludeIds: Set<string>,
): InventoryStockDto[] => {
   const query = searchTerm.trim().toLowerCase();

   return stocks.filter((stock) => {
      if (excludeIds.has(stock.product_stock_id)) return false;
      if (!query) return true;

      return [
         stock.product_information?.product_name,
         stock.product_information?.product_code,
         stock.product_information?.category_information?.name,
         stock.product_information?.unit_measure_information?.name,
      ].some((val) => (val ?? "").toLowerCase().includes(query));
   });
};

export interface BuildInventoryStockColumnsParams {
   selectionType: InventoryStockSelectionType;
   selectedIds: Set<string>;
   onSelectSingle: (stock: InventoryStockDto) => void;
   onToggleMultiple: (stock: InventoryStockDto) => void;
}

export const buildInventoryStockColumns = ({
   selectionType,
   selectedIds,
   onSelectSingle,
   onToggleMultiple,
}: BuildInventoryStockColumnsParams): TableColumn<InventoryStockDto>[] => [
   {
      key: "select",
      label: "",
      render: (row) => {
         const isChecked = selectedIds.has(row.product_stock_id);
         const name = row.product_information?.product_name || row.product_stock_id;

         return (
            <div onClick={(event) => event.stopPropagation()}>
               {selectionType === "single" ? (
                  <RadioButton
                     name="select-inventory-stock-single"
                     checked={isChecked}
                     onChange={() => onSelectSingle(row)}
                     aria-label={`Seleccionar ${name}`}
                  />
               ) : (
                  <Checkbox
                     checked={isChecked}
                     onChange={() => onToggleMultiple(row)}
                     aria-label={`Seleccionar ${name}`}
                  />
               )}
            </div>
         );
      },
   },
   {
      key: "product_name",
      label: "Insumo",
      render: (row) => (
         <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
               {row.product_information?.product_name || "—"}
            </span>
            {(row.product_information?.product_code ||
               row.product_information?.category_information?.name) && (
               <span className="text-xs text-slate-500 dark:text-slate-400">
                  {[
                     row.product_information?.product_code,
                     row.product_information?.category_information?.name,
                  ]
                     .filter(Boolean)
                     .join(" · ")}
               </span>
            )}
         </div>
      ),
   },
   {
      key: "unit",
      label: "Unidad",
      render: (row) => (
         <span className="text-slate-600 dark:text-slate-300">
            {row.product_information?.unit_measure_information?.name ||
               row.product_information?.unit_measure_information?.symbol ||
               "—"}
         </span>
      ),
   },
   {
      key: "available_quantity",
      label: "Existencia",
      render: (row) => (
         <span className="font-semibold text-slate-900 dark:text-slate-100">
            {row.available_quantity}
         </span>
      ),
   },
   {
      key: "min_max",
      label: "Mín. / Máx.",
      render: (row) => (
         <span className="text-slate-600 dark:text-slate-300">
            {row.minimum_stock} / {row.maximum_stock ?? "—"}
         </span>
      ),
   },
   {
      key: "status",
      label: "Estado",
      render: (row) => {
         const badge = resolveInventoryStockBadge(row);
         return <Badges color="info" className={badge.className} label={badge.label} />;
      },
   },
];
