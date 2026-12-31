import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export type UserStatusValue = "Active" | "Inactive" | "Locked";
export type UserTypeValue = "StandardUser" | "EmployeeSelfService";

export interface UserAssignedModuleRole {
  module_id: string;
  module_code: string;
  module_name: string;
  role_id: string;
  role_name: string;
  role_type: string;
}

export interface UserManagementListItem {
  user_id: string;
  user_name: string | null;
  full_name: string | null;
  email: string | null;
  identification_number: string | null;
  picture_url: string | null;
  user_status: UserStatusValue;
  user_type: UserTypeValue;
  has_current_company_profile: boolean;
  branch_id: string | null;
  branch_name: string | null;
  area_id: string | null;
  area_name: string | null;
  cost_center_id: string | null;
  cost_center_name: string | null;
  modules_count: number;
  modules: UserAssignedModuleRole[];
  is_online: boolean;
  last_login_at: string | null;
  last_device: string | null;
  last_company_alias: string | null;
  last_company_name: string | null;
  created_at: string;
}

export type GetUsersResponse = PaginateBaseResponse<UserManagementListItem>;

export interface UserCatalogModuleItem {
  module_id: string;
  code: string;
  custom_code?: string | null;
  name: string;
}

export type ModuleStatusValue = "Active" | "Inactive" | "Maintenance";

export interface CompanyModuleCatalogItem {
  module_id: string;
  code: string;
  custom_code: string | null;
  module_name: string;
  description: string | null;
  path_redirect: string | null;
  icon_normal_url: string | null;
  icon_neutral_url: string | null;
  module_status: ModuleStatusValue;
  is_enabled_for_company: boolean;
}

export interface UpdateCompanyModuleRequest {
  is_active?: boolean;
  module_status?: ModuleStatusValue;
}

export interface CreateModuleRequest {
  company_id: string;
  module_name: string;
  code?: string;
  description?: string;
  path_redirect?: string;
  icon_normal_url?: string;
  icon_neutral_url?: string;
  status?: ModuleStatusValue;
  assign_to_all_companies?: boolean;
  company_ids?: string[];
}

export interface UserCatalogRoleItem {
  role_id: string;
  name: string;
  role_type: string;
}

export interface UserCatalogBranchItem {
  branch_id: string;
  branch_name: string;
  branch_code: string | null;
}

export interface UserCatalogAreaItem {
  work_area_id: string;
  work_area_name: string;
}

export interface UserCatalogCostCenterItem {
  cost_center_id: string;
  cost_center_name: string;
  work_area_id: string | null;
  branch_id: string | null;
}

export interface UserCatalogCompanyItem {
  company_id: string;
  company_name: string;
  alias: string | null;
}

export interface UserManagementCatalogs {
  companies?: UserCatalogCompanyItem[];
  modules: UserCatalogModuleItem[];
  roles: UserCatalogRoleItem[];
  branches: UserCatalogBranchItem[];
  areas: UserCatalogAreaItem[];
  cost_centers: UserCatalogCostCenterItem[];
}

export interface UserProfileDetail {
  profile_id: string;
  company_id: string;
  company_name: string;
  company_alias: string | null;
  is_active: boolean;
  branch_id: string;
  branch_name: string | null;
  branch_code: string | null;
  area_id: string;
  area_name: string | null;
  cost_center_id: string;
  cost_center_name: string | null;
  modules: UserAssignedModuleRole[];
  created_at: string;
}

export interface UserDetail {
  user_id: string;
  user_name: string | null;
  full_name: string | null;
  email: string | null;
  identification_number: string | null;
  picture_url: string | null;
  user_status: UserStatusValue;
  user_type: UserTypeValue;
  active_sessions_count: number;
  is_online: boolean;
  last_login_at: string | null;
  last_device: string | null;
  last_company_alias: string | null;
  last_company_name: string | null;
  created_at: string;
  profiles: UserProfileDetail[];
}

export interface GetUsersRequest {
  company_id: string;
  search?: string;
  status?: UserStatusValue | "";
  user_type?: UserTypeValue | "";
  branch_id?: string;
  area_id?: string;
  page_number?: number;
  page_size?: number;
}

export interface UserModuleRoleInput {
  module_code: string;
  role_id: string;
}

export interface CreateUserRequest {
  company_id: string;
  full_name: string;
  email: string;
  password: string;
  user_type: UserTypeValue;
  identification_number?: string;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
  modules_with_access: UserModuleRoleInput[];
}

export interface CreateUserResponse {
  user_name?: string | null;
  full_name?: string | null;
  description?: string | null;
  user_type?: UserTypeValue | string;
}

export interface UpdateUserRequest {
  company_id: string;
  user_id: string;
  full_name?: string;
  email?: string;
  identification_number?: string;
  user_type?: UserTypeValue;
  branch_id?: string;
  area_id?: string;
  cost_center_id?: string;
  modules_with_access?: UserModuleRoleInput[];
}

export interface UpdateUserStatusRequest {
  company_id: string;
  user_id: string;
  status: UserStatusValue;
  reason?: string;
}

export interface ChangeUserPasswordRequest {
  company_id: string;
  user_id: string;
  new_password: string;
  revoke_active_sessions?: boolean;
}

export interface AssignUserProfileRequest {
  company_id: string;
  user_id: string;
  target_company_id: string;
  branch_id: string;
  area_id: string;
  cost_center_id: string;
  is_active?: boolean;
  modules_with_access: UserModuleRoleInput[];
}

export interface UpdateUserProfileRequest {
  company_id: string;
  user_id: string;
  profile_id: string;
  branch_id?: string;
  area_id?: string;
  cost_center_id?: string;
  is_active?: boolean;
  modules_with_access?: UserModuleRoleInput[];
}
