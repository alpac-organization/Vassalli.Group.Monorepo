export interface UserCompanyTenantResponse {
  company_id: string;
  company_name: string;
  alias: string;
  image_url: string | null;
  neutral_image_url: string | null;
  branch_name: string | null;
  area_name: string | null;
  is_current: boolean;
}
