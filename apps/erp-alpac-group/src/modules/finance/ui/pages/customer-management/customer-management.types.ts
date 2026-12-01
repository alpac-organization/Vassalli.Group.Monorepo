import type { CustomerDto, CustomerDetailDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type { CustomerDto, CustomerDetailDto };

export interface CustomerFormValues {
  legal_name: string;
  identification_number: string;
  identification_type: string;
  customer_type: string;
  consignee_id: string;
  credit_days: number;
  grace_days: number;
  phone: string;
  address: string;
}

export type CustomerFiltersValues = {
  legal_name: string;
  identification_number: string;
  customer_type: string;
};
