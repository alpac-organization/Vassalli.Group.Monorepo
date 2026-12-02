export interface ProductSupplierTarget {
	product_id: string;
	product_name: string;
}

export interface ProductSuppliersModalProps {
	isOpen: boolean;
	onClose: () => void;
	selectedProduct: ProductSupplierTarget | null;
	canAssociate?: boolean;
	onRequestSuccess?: (message: string) => void;
	onRequestError?: (message?: string) => void;
}
