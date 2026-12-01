import type { GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type CustomerTableProps = {
  data: GetCustomersResponse | undefined;
  pagination?: React.ReactNode;
  onSelect?: (client: any) => void;
};
