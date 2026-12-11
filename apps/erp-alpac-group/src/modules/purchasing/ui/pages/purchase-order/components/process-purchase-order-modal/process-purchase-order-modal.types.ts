import type { ConfirmPurchaseOrderItemPayload } from "@app/modules/purchasing/domain/ApiContract/Requests/purchase/confirm-purchase-order-payload";
import type { GetPurchaseOrdersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-orders-response";

export type ProcessPurchaseOrderModalProps = {
	isOpen: boolean;
	order: GetPurchaseOrdersResponse | null;
	isLoading?: boolean;
	onClose: () => void;
	onConfirm: (items: ConfirmPurchaseOrderItemPayload[]) => void;
};
