export interface ServicesCategoryDto {
  services_category_id: string;
  service_type: string;
  code: string;
  name: string;
  description: string | null;
}

export interface ServicesCategoryIdResult {
  services_category_id: string;
}

export type GetServicesCategoriesResponse = ServicesCategoryDto[];
