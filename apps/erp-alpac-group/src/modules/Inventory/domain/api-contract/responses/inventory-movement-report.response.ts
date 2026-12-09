export interface InventoryMovementTotals {
   count: number;
   units: number;
   total: number;
}

export interface InventoryMovementEntry {
   date: string;
   document_code: string | null;
   stock_code: string | null;
   product_name: string | null;
   reference: string | null;
   units: number;
   cost: number;
   total: number;
   supplier: string | null;
   minimum_cost: number;
   maximum_cost: number;
}

export interface InventoryMovementExit {
   date: string;
   document_code: string | null;
   stock_code: string | null;
   product_name: string | null;
   reference: string | null;
   units: number;
   cost: number;
   total: number;
   service_order_code: string | null;
   maximum_cost: number;
}

export interface InventoryMovementReport {
   generated_at: string;
   generated_by: string | null;
   from: string;
   to: string;
   total_entrada: InventoryMovementTotals;
   total_salida: InventoryMovementTotals;
   movimiento_producto: InventoryMovementTotals;
   entradas: InventoryMovementEntry[];
   salidas: InventoryMovementExit[];
}
