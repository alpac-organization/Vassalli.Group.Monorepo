import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type SelectableCustomer = CustomerDto;
export type CustomerSelectionType = "single" | "multiple";

export interface SelectCustomerModalProps {
   isOpen: boolean;
   title?: string;
   description?: string;
   tableTitle?: string;
   confirmLabel?: string;
   selectionType?: CustomerSelectionType;
   selectedIds?: string[];
   excludeCustomerIds?: string[];
   allowEmptyConfirm?: boolean;
   onClose: () => void;
   onSelect: (customers: SelectableCustomer[]) => void;
}
