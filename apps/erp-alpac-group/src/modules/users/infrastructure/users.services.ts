import type { IHttpHandler } from "@app/core/ports";
import type {
  AssignUserProfileRequest,
  ChangeUserPasswordRequest,
  CompanyModuleCatalogItem,
  CreateModuleRequest,
  CreateUserRequest,
  CreateUserResponse,
  GetUsersRequest,
  GetUsersResponse,
  UpdateCompanyModuleRequest,
  UpdateUserProfileRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  UserDetail,
  UserManagementCatalogs,
} from "@app/modules/users/domain/api-contract/users.types";

export class UsersServices {
  private readonly apiHandler: IHttpHandler;

  public constructor(httpHandler: IHttpHandler) {
    this.apiHandler = httpHandler;
  }

  public async getUsers(payload: GetUsersRequest): Promise<GetUsersResponse> {
    const {
      company_id,
      search,
      status,
      user_type,
      branch_id,
      area_id,
      page_number = 1,
      page_size = 10,
    } = payload;

    const params = new URLSearchParams();
    params.set("page_number", String(page_number));
    params.set("page_size", String(page_size));
    if (search?.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (user_type) params.set("user_type", user_type);
    if (branch_id) params.set("branch_id", branch_id);
    if (area_id) params.set("area_id", area_id);

    return this.apiHandler.get<GetUsersResponse>(
      `/companies/${company_id}/users?${params.toString()}`,
    );
  }

  public async getCatalogs(
    companyId: string,
    targetCompanyId?: string,
  ): Promise<UserManagementCatalogs> {
    const query = targetCompanyId
      ? `?target_company_id=${encodeURIComponent(targetCompanyId)}`
      : "";
    return this.apiHandler.get<UserManagementCatalogs>(
      `/companies/${companyId}/users/catalogs${query}`,
    );
  }

  public async getCompanyModules(
    companyId: string,
  ): Promise<CompanyModuleCatalogItem[]> {
    return this.apiHandler.get<CompanyModuleCatalogItem[]>(
      `/companies/${companyId}/modules`,
    );
  }

  public async createModule(payload: CreateModuleRequest): Promise<void> {
    const { company_id, ...body } = payload;
    await this.apiHandler.post<void>(`/companies/${company_id}/modules`, body);
  }

  public async toggleCompanyModule(
    companyId: string,
    moduleId: string,
    payload: UpdateCompanyModuleRequest,
  ): Promise<CompanyModuleCatalogItem> {
    return this.apiHandler.put<CompanyModuleCatalogItem>(
      `/companies/${companyId}/modules/${moduleId}`,
      payload,
    );
  }

  public async createUser(
    payload: CreateUserRequest,
  ): Promise<CreateUserResponse> {
    const { company_id, ...body } = payload;
    return this.apiHandler.post<CreateUserResponse>(
      `/companies/${company_id}/users`,
      body,
    );
  }

  public async updateUser(payload: UpdateUserRequest): Promise<boolean> {
    const { company_id, user_id, ...body } = payload;
    return this.apiHandler.patch<boolean>(
      `/companies/${company_id}/users/${user_id}`,
      body,
    );
  }

  public async updateUserStatus(
    payload: UpdateUserStatusRequest,
  ): Promise<boolean> {
    const { company_id, user_id, ...body } = payload;
    return this.apiHandler.patch<boolean>(
      `/companies/${company_id}/users/${user_id}/status`,
      body,
    );
  }

  public async changeUserPassword(
    payload: ChangeUserPasswordRequest,
  ): Promise<boolean> {
    const { company_id, user_id, ...body } = payload;
    return this.apiHandler.patch<boolean>(
      `/companies/${company_id}/users/${user_id}/password`,
      body,
    );
  }

  public async getUserDetail(
    companyId: string,
    userId: string,
  ): Promise<UserDetail> {
    return this.apiHandler.get<UserDetail>(
      `/companies/${companyId}/users/${userId}`,
    );
  }

  public async assignUserProfile(
    payload: AssignUserProfileRequest,
  ): Promise<string> {
    const { company_id, user_id, ...body } = payload;
    return this.apiHandler.post<string>(
      `/companies/${company_id}/users/${user_id}/profiles`,
      body,
    );
  }

  public async updateUserProfile(
    payload: UpdateUserProfileRequest,
  ): Promise<boolean> {
    const { company_id, user_id, profile_id, ...body } = payload;
    return this.apiHandler.patch<boolean>(
      `/companies/${company_id}/users/${user_id}/profiles/${profile_id}`,
      body,
    );
  }
}
