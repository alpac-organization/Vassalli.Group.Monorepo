export interface ConfirmPurchaseOrderItemPayload {
	purchase_order_item_id: string;
	quantity: number;
}

export interface ConfirmPurchaseOrderPayload {
	company_id: string;
	module_code: string;
	purchase_order_id: string;
	items: ConfirmPurchaseOrderItemPayload[];
}
