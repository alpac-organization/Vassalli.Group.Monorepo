export interface InventoryTurnoverReportItem {
   category: string | null;
   product_name: string | null;
   stock_code: string | null;
   available_units: number;
   unit_cost: number;
   total: number;
   total_purchases: number;
   last_purchase_date: string | null;
   total_dispatches: number;
   purchase_units: number;
   last_dispatch_date: string | null;
   dispatched_units: number;
   historical_min_cost: number;
   historical_max_cost: number;
   min_dispatched_units: number;
   max_dispatched_units: number;
   configured_min_stock: number;
   configured_max_stock: number | null;
   monthly_rotation_index: number;
   annual_rotation_index: number;
}
