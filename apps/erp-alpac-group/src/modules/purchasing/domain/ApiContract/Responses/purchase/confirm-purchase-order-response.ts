export interface ConfirmPurchaseOrderResponse {
	purchase_order_id: string;
	purchase_order_code: string | null;
	is_partial: boolean;
	sub_purchase_request_id: string | null;
	sub_purchase_request_code: string | null;
}
