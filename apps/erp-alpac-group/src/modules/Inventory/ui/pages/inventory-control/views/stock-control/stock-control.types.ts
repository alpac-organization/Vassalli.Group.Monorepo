import type { InventoryStockData } from "@app/modules/Inventory/domain/api-contract/responses/inventory-stocks.response";

export interface StockControlFilters {
    category_id?:    string;
    product_code?:   string;
    product_name?:   string;
    branch_id?:      string;
    area_id?:        string;
    cost_center_id?: string;
    usage_type?:     string;

    page_number?:  number;
    page_size?:    number;
}

//Acciones de context menu
export interface ContextMenuItemsProps extends ActionsMenuContext {
    item: InventoryStockData;
}

//Acciones de las columnas de contexto
export interface ActionsMenuContext {
    onEditStock?: (stock: InventoryStockData) => void;
    onDeleteInventoryStock?: (stock: InventoryStockData) => void;
    onManageSuppliers?: (stock: InventoryStockData) => void;
    canManageSuppliers?: boolean;
}

export interface InventoryStocksColumnsToTableProps {
    ActionsMenuContext: ActionsMenuContext;
}

export interface StockModalActions { 
    openEditStockModal: boolean; 
    openDeleteStockModal: boolean 
}