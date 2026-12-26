import { useNavigate } from "react-router-dom";
import {
  AxiosHttpAdapter,
  httpHandler,
  warehouseHttpHandler,
} from "@app/core/adapters";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { AuthenticationServices } from "@app/modules/auth/infrastructure/services/AuthenticationServices";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useInactivityStore } from "@app/shared/stores/useInactivityStore";
import { setDocumentFavicon } from "@app/shared/utils/set-document-favicon";
import {
  clearControlVacationsSelectionStorage,
  clearPayrollSelectionStorage,
  clearSessionPersistedStores,
} from "@app/modules/auth/utils/save-state-storage";

import type { LoginRequest } from "@app/modules/auth/domain/ApiContract/Requests/login.request";
import type { LogoutRequest } from "@app/modules/auth/domain/ApiContract/Requests/logout.request";

const authService = new AuthenticationServices(httpHandler);
httpHandler.setAuthenticationService(authService);
warehouseHttpHandler.setAuthenticationService(authService);

export const MY_COMPANIES_QUERY_KEY = "auth-my-companies";

export const useMyCompanies = (enabled = true) => {
  const { companyId } = useUserStore();
  return useQuery({
    queryKey: [MY_COMPANIES_QUERY_KEY, companyId],
    queryFn: () => authService.GetMyCompanies(),
    enabled: enabled && Boolean(companyId) && CookieStorageAdapter.hasSession(),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

export const useAuth = function () {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const startLoginProcess = useMutation({
    mutationKey: ["Login"],
    mutationFn: (payload: LoginRequest) =>
      authService.StartLoginProcess(payload),
    onSuccess: (response) => {
      const companyAlias = response.company_information.alias.toLowerCase();

      // RefreshToken vive exclusivamente en Cookie HttpOnly; AccessToken (20 min) solo en memoria RAM.
      AxiosHttpAdapter.setAccessToken(response.access_token);
      CookieStorageAdapter.setCsrfToken(response.csrf_token);
      CookieStorageAdapter.setSessionActive();
      CookieStorageAdapter.setCompanyAlias(companyAlias);
      useInactivityStore.getState().recordActivity();

      useUserStore.setState({
        fullName: response.full_name,
        email: response.email,
        userName: response.user_name,
        companyId: response.company_information.company_id,
        companyName: response.company_information.company_name,
        companyAlias: response.company_information.alias,
        identificationNumber: response.identification_number,
        pictureUrl: (response as { picture_url?: string | null }).picture_url ?? "",
        userType: response.user_type,
        areaId: response.area_id,
        branchId: response.branch_id,
        branchCode: response.branch_code ?? "",
        costCenterId: response.cost_center_information?.cost_center_id,
        costCenterName: response.cost_center_information?.cost_center_name,
        costCenterCode: response.cost_center_information?.cost_center_code.toString(),
      });

      const sessionLogo = response.company_information.image_url;
      const sessionNeutralLogo = response.company_information.neutral_image_url;
      if (sessionLogo || sessionNeutralLogo) {
        useCompanyStore.setState((prev) => ({
          urlImage: sessionLogo ?? prev.urlImage,
          neutralUrlImage:
            sessionNeutralLogo ?? sessionLogo ?? prev.neutralUrlImage,
        }));
      }

      // Limpiamos queries previas de sesión sin invalidar el catálogo público ["companies"]
      // mientras LoginPage termina de desmontarse durante la navegación.
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "companies",
      });

      navigate(`/${companyAlias}/dashboard`, {
        replace: true,
      });
    },
  });

  const startProcessToCloseSession = useMutation({
    mutationKey: ["logout"],
    mutationFn: (payload: LogoutRequest) =>
      authService.StartProcessToCloseSession(payload),
    onSuccess: async () => {
      AxiosHttpAdapter.clearAccessToken();
      clearControlVacationsSelectionStorage();
      clearPayrollSelectionStorage();
      clearSessionPersistedStores();
      CookieStorageAdapter.clearAuth();
      queryClient.clear();

      navigate("/auth", {
        replace: true,
      });
    },
    onError: async () => {
      AxiosHttpAdapter.clearAccessToken();
      clearControlVacationsSelectionStorage();
      clearPayrollSelectionStorage();
      clearSessionPersistedStores();
      CookieStorageAdapter.clearAuth();
      queryClient.clear();

      navigate("/auth", {
        replace: true,
      });
    },
  });

  const switchCompany = useMutation({
    mutationKey: ["switch-company"],
    mutationFn: (targetCompanyId: string) =>
      authService.SwitchCompany(targetCompanyId),
    onSuccess: (response) => {
      const companyAlias = response.company_information.alias.toLowerCase();

      AxiosHttpAdapter.setAccessToken(response.access_token);
      CookieStorageAdapter.setCsrfToken(response.csrf_token);
      CookieStorageAdapter.setSessionActive();
      CookieStorageAdapter.setCompanyAlias(companyAlias);
      useInactivityStore.getState().recordActivity();

      clearControlVacationsSelectionStorage();
      clearPayrollSelectionStorage();

      useUserStore.setState({
        fullName: response.full_name,
        email: response.email,
        userName: response.user_name,
        companyId: response.company_information.company_id,
        companyName: response.company_information.company_name,
        companyAlias: response.company_information.alias,
        identificationNumber: response.identification_number,
        pictureUrl:
          (response as { picture_url?: string | null }).picture_url ?? "",
        userType: response.user_type,
        areaId: response.area_id,
        branchId: response.branch_id,
        branchCode: response.branch_code ?? "",
        costCenterId: response.cost_center_information?.cost_center_id,
        costCenterName: response.cost_center_information?.cost_center_name,
        costCenterCode:
          response.cost_center_information?.cost_center_code.toString(),
        moduleCode: "",
        moduleName: "",
        moduleBasePath: "",
        role: "",
      });

      const sessionLogo = response.company_information.image_url;
      const sessionNeutralLogo = response.company_information.neutral_image_url;
      if (sessionLogo || sessionNeutralLogo) {
        useCompanyStore.setState((prev) => ({
          urlImage: sessionLogo ?? prev.urlImage,
          neutralUrlImage:
            sessionNeutralLogo ?? sessionLogo ?? prev.neutralUrlImage,
        }));
        setDocumentFavicon(sessionLogo ?? sessionNeutralLogo ?? "");
      }

      queryClient.clear();

      navigate(`/${companyAlias}/dashboard`, {
        replace: true,
      });
    },
  });

  return {
    startLoginProcess,
    startProcessToCloseSession,
    switchCompany,
  };
};
