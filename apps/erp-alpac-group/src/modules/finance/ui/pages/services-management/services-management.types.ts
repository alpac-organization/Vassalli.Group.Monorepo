import type { ServicesCategoryDto } from "@app/modules/services/domain/ApiContract/Responses/services-category-responses/get-services-categories.response";
import type { ChargeItemDto } from "@app/modules/services/domain/ApiContract/Responses/charge-item-responses/get-charge-items.response";

export type { ServicesCategoryDto, ChargeItemDto };

export type ServicesFiltersValues = {
  search: string;
};

export type ServicesCategoryFormValues = {
  service_type: string;
  code: string;
  name: string;
  description: string;
};

export type ChargeItemFormValues = {
  code: string;
  name: string;
  description: string;
};
