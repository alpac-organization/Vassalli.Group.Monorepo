import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";

export type SupplierSelectionType = "single" | "multiple";

export type SelectSupplierModalProps = {
	isOpen: boolean;
	selectionType?: SupplierSelectionType;
	excludeSupplierIds?: string[];
	title?: string;
	description?: string;
	tableTitle?: string;
	confirmLabel?: string;
	onClose: () => void;
	onSelect: (suppliers: GetSuppliersResponse[]) => void;
};
