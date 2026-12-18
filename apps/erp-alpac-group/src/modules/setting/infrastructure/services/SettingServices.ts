import type { IHttpHandler } from "@app/core/ports";

export interface MyUserModuleAccess {
  module_code: string;
  module_name: string;
  role_type: string;
}

export interface MyUserProfileResponse {
  user_id: string;
  full_name?: string | null;
  user_name?: string | null;
  email?: string | null;
  identification_number?: string | null;
  picture_url?: string | null;
  user_type: string;
  user_status: string;
  company_id: string;
  company_name?: string | null;
  company_alias?: string | null;
  branch_name?: string | null;
  branch_code?: string | null;
  work_area_name?: string | null;
  cost_center_code?: string | null;
  cost_center_name?: string | null;
  active_modules: MyUserModuleAccess[];
}

export interface UpdateMyProfilePictureResponse {
  picture_url?: string | null;
}

export class SettingServices {
  private readonly httpClient: IHttpHandler;

  constructor(httpClient: IHttpHandler) {
    this.httpClient = httpClient;
  }

  async GetMyProfile(companyId: string): Promise<MyUserProfileResponse> {
    return this.httpClient.get<MyUserProfileResponse>(
      `/companies/${companyId}/users/me`,
    );
  }

  async UpdateMyProfilePicture(
    companyId: string,
    base64Image: string | null,
  ): Promise<UpdateMyProfilePictureResponse> {
    return this.httpClient.put<UpdateMyProfilePictureResponse>(
      `/companies/${companyId}/users/me/picture`,
      { base64_image: base64Image },
    );
  }
}
