import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type CustomerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  customer?: CustomerDto | null;
};
