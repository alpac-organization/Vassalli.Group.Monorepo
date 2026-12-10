import type {
  CustomerDto,
  CustomerAttachmentDto,
  CustomerAttachmentInput,
  CustomerContactDto,
  CustomerContactInput,
  CustomerCostCenterDto,
  CustomerDetailDto,
} from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

export type {
  CustomerDto,
  CustomerDetailDto,
  CustomerAttachmentDto,
  CustomerAttachmentInput,
  CustomerContactDto,
  CustomerContactInput,
  CustomerCostCenterDto,
};

export interface CustomerFormValues {
  legal_name: string;
  trade_name: string;
  identification_number: string;
  identification_type: string;
  customer_type: string;
  tax_regime: string;
  agency_id: string;
  credit_days: number;
  grace_days: number;
  address: string;
  contacts: CustomerContactInput[];
  cost_center_ids: string[];
  attachments: CustomerAttachmentInput[];
  attachment_ids_to_delete: string[];
}

export type CustomerFiltersValues = {
  legal_name: string;
  identification_number: string;
  customer_type: string;
};
