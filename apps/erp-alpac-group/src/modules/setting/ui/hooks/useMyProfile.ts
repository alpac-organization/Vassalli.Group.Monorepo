import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { httpHandler } from "@app/core/adapters";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  SettingServices,
  type MyUserProfileResponse,
} from "@app/modules/setting/infrastructure/services/SettingServices";

const settingServices = new SettingServices(httpHandler);

export const useMyProfile = () => {
  const companyId = useUserStore((state) => state.companyId);
  const queryClient = useQueryClient();

  const myProfileQuery = useQuery<MyUserProfileResponse>({
    queryKey: ["my-user-profile", companyId],
    queryFn: async () => {
      const data = await settingServices.GetMyProfile(companyId);
      if (data.picture_url !== undefined) {
        useUserStore.setState({ pictureUrl: data.picture_url ?? "" });
      }
      return data;
    },
    enabled: Boolean(companyId),
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });

  const updatePictureMutation = useMutation({
    mutationFn: (base64Image: string | null) =>
      settingServices.UpdateMyProfilePicture(companyId, base64Image),
    onSuccess: (response) => {
      const nextUrl =
        response?.picture_url ??
        (response as { pictureUrl?: string | null } | undefined)?.pictureUrl ??
        "";
      useUserStore.setState({ pictureUrl: nextUrl });
      queryClient.setQueryData<MyUserProfileResponse | undefined>(
        ["my-user-profile", companyId],
        (prev) => (prev ? { ...prev, picture_url: nextUrl || null } : prev),
      );
      void queryClient.invalidateQueries({
        queryKey: ["my-user-profile", companyId],
      });
    },
  });

  return {
    myProfileQuery,
    updatePictureMutation,
  };
};
