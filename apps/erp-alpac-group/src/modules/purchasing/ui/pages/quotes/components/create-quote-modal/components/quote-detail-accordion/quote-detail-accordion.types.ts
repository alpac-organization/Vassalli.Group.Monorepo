import type { PurchaseRequestProductInformation } from "@app/modules/purchasing/domain/ApiContract/Responses/purchase/get-purchase-request-details-response";
import type { DraftQuotationItem } from "../quote-products-modal/quote-product-modal.types";

export interface QuoteDetailAccordionProps {
	quoteDetailIndex: number;
	accordionValue: string;
	requestedProduct?: PurchaseRequestProductInformation;
	isSelected?: boolean;
	assignedSuppliersCount?: number;
	draftQuotations?: DraftQuotationItem[];
	onSelectedChange?: (requestedProduct: PurchaseRequestProductInformation, isSelected: boolean) => void;
	onEditQuotation?: (requestedProduct: PurchaseRequestProductInformation) => void;
}
