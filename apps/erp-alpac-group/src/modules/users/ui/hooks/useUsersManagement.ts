import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosHttpAdapter, httpHandler } from "@app/core/adapters/axiosAdapter";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import { UsersServices } from "@app/modules/users/infrastructure/users.services";
import type {
  AssignUserProfileRequest,
  ChangeUserPasswordRequest,
  CreateModuleRequest,
  CreateUserRequest,
  GetUsersRequest,
  GetUsersResponse,
  ModuleStatusValue,
  UpdateUserProfileRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  UserDetail,
} from "@app/modules/users/domain/api-contract/users.types";

const usersServices = new UsersServices(httpHandler);

export const USERS_QUERY_KEY = "users-management";
export const USERS_CATALOGS_QUERY_KEY = "users-management-catalogs";
export const USER_DETAIL_QUERY_KEY = "users-management-detail";
export const MODULES_CATALOG_QUERY_KEY = "users-modules-catalog";

export const useModulesCatalog = (companyId: string, enabled = true) => {
  const queryClient = useQueryClient();

  const GetModulesCatalog = useQuery({
    queryKey: [MODULES_CATALOG_QUERY_KEY, companyId],
    queryFn: () => usersServices.getCompanyModules(companyId),
    enabled: enabled && Boolean(companyId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const CreateModule = useMutation({
    mutationKey: ["create-module"],
    mutationFn: (req: CreateModuleRequest) => usersServices.createModule(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODULES_CATALOG_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USERS_CATALOGS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });

  const ToggleCompanyModule = useMutation({
    mutationKey: ["toggle-company-module"],
    mutationFn: ({
      module_id,
      is_active,
      module_status,
    }: {
      module_id: string;
      is_active?: boolean;
      module_status?: ModuleStatusValue;
    }) =>
      usersServices.toggleCompanyModule(companyId, module_id, {
        ...(is_active !== undefined ? { is_active } : {}),
        ...(module_status !== undefined ? { module_status } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODULES_CATALOG_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USERS_CATALOGS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });

  return { GetModulesCatalog, CreateModule, ToggleCompanyModule };
};

export const useUserDetail = (
  companyId: string,
  userId: string | null | undefined,
  enabled = true,
) => {
  return useQuery({
    queryKey: [USER_DETAIL_QUERY_KEY, companyId, userId ?? ""],
    queryFn: () => usersServices.getUserDetail(companyId, userId!),
    enabled: enabled && Boolean(companyId) && Boolean(userId),
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useUsersCatalogs = (
  companyId: string,
  targetCompanyId?: string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [USERS_CATALOGS_QUERY_KEY, companyId, targetCompanyId ?? ""],
    queryFn: () => usersServices.getCatalogs(companyId, targetCompanyId),
    enabled: enabled && Boolean(companyId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useUsersManagement = (
  payload: GetUsersRequest,
  options?: { enabled?: boolean },
) => {
  const queryClient = useQueryClient();

  const GetUsers = useQuery({
    queryKey: [
      USERS_QUERY_KEY,
      payload.company_id,
      payload.search ?? "",
      payload.status ?? "",
      payload.user_type ?? "",
      payload.branch_id ?? "",
      payload.area_id ?? "",
      payload.page_number ?? 1,
      payload.page_size ?? 10,
    ],
    queryFn: () => usersServices.getUsers(payload),
    enabled: (options?.enabled ?? true) && Boolean(payload.company_id),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const GetCatalogs = useQuery({
    queryKey: [USERS_CATALOGS_QUERY_KEY, payload.company_id],
    queryFn: () => usersServices.getCatalogs(payload.company_id),
    enabled: (options?.enabled ?? true) && Boolean(payload.company_id),
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const invalidateUsers = () => {
    queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [USER_DETAIL_QUERY_KEY] });
  };

  const CreateUser = useMutation({
    mutationKey: ["create-user"],
    mutationFn: (req: CreateUserRequest) => usersServices.createUser(req),
    onSuccess: invalidateUsers,
  });

  const UpdateUser = useMutation({
    mutationKey: ["update-user"],
    mutationFn: (req: UpdateUserRequest) => usersServices.updateUser(req),
    onSuccess: invalidateUsers,
  });

  const UpdateUserStatus = useMutation({
    mutationKey: ["update-user-status"],
    mutationFn: (req: UpdateUserStatusRequest) =>
      usersServices.updateUserStatus(req),
    onSuccess: invalidateUsers,
  });

  const ChangeUserPassword = useMutation({
    mutationKey: ["change-user-password"],
    mutationFn: (req: ChangeUserPasswordRequest) =>
      usersServices.changeUserPassword(req),
  });

  const AssignUserProfile = useMutation({
    mutationKey: ["assign-user-profile"],
    mutationFn: (req: AssignUserProfileRequest) =>
      usersServices.assignUserProfile(req),
    onSuccess: invalidateUsers,
  });

  const UpdateUserProfile = useMutation({
    mutationKey: ["update-user-profile"],
    mutationFn: (req: UpdateUserProfileRequest) =>
      usersServices.updateUserProfile(req),
    onSuccess: invalidateUsers,
  });

  return {
    GetUsers,
    GetCatalogs,
    CreateUser,
    UpdateUser,
    UpdateUserStatus,
    ChangeUserPassword,
    AssignUserProfile,
    UpdateUserProfile,
  };
};

interface PresenceEventPayload {
  user_id: string;
  is_online: boolean;
  last_login_at: string;
  company_id?: string | null;
}

export const useUserPresenceStream = (
  companyId: string,
  enabled = true,
) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !companyId || !CookieStorageAdapter.hasSession()) return;

    const baseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
    if (!baseUrl) return;

    const apiKey = (import.meta.env.VITE_API_KEY ?? "").trim();
    let isDisposed = false;
    let abortController: AbortController | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = () => {
      if (isDisposed) return;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        void connect();
      }, 4000);
    };

    const applyPresenceEvent = (evt: PresenceEventPayload) => {
      queryClient.setQueriesData<GetUsersResponse>(
        { queryKey: [USERS_QUERY_KEY] },
        (prev) => {
          if (!prev?.data) return prev;
          let changed = false;
          const updated = prev.data.map((u) => {
            if (u.user_id !== evt.user_id) return u;
            changed = true;
            return {
              ...u,
              is_online: evt.is_online,
              last_login_at: evt.last_login_at,
            };
          });
          if (!changed) return prev;
          updated.sort((a, b) => Number(b.is_online) - Number(a.is_online));
          return { ...prev, data: updated };
        },
      );

      queryClient.setQueriesData<UserDetail>(
        { queryKey: [USER_DETAIL_QUERY_KEY, companyId, evt.user_id] },
        (prev) =>
          prev
            ? {
                ...prev,
                is_online: evt.is_online,
                last_login_at: evt.last_login_at,
              }
            : prev,
      );
    };

    const connect = async () => {
      if (isDisposed || !CookieStorageAdapter.hasSession()) return;

      abortController?.abort();
      abortController = new AbortController();

      const headers: Record<string, string> = {
        Accept: "text/event-stream",
      };
      if (apiKey) headers["x-api-key"] = apiKey;

      const token = AxiosHttpAdapter.getAccessToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      try {
        const response = await fetch(
          `${baseUrl}/companies/${companyId}/users/presence-events`,
          {
            method: "GET",
            credentials: "include",
            headers,
            signal: abortController.signal,
            cache: "no-store",
          },
        );

        if (!response.ok || !response.body) {
          scheduleReconnect();
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let currentEvent = "";

        while (!isDisposed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (line === "") {
              currentEvent = "";
              continue;
            }
            if (line.startsWith(":")) continue;

            if (line.startsWith("event:")) {
              currentEvent = line.slice("event:".length).trim();
              continue;
            }

            if (
              line.startsWith("data:") &&
              currentEvent === "presence_changed"
            ) {
              const rawJson = line.slice("data:".length).trim();
              try {
                const parsed = JSON.parse(rawJson) as PresenceEventPayload;
                if (parsed?.user_id) {
                  applyPresenceEvent(parsed);
                }
              } catch {
                // ignore malformed SSE payload
              }
            }
          }
        }

        if (!isDisposed) scheduleReconnect();
      } catch {
        if (!isDisposed) scheduleReconnect();
      }
    };

    void connect();

    return () => {
      isDisposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      abortController?.abort();
    };
  }, [companyId, enabled, queryClient]);
};
