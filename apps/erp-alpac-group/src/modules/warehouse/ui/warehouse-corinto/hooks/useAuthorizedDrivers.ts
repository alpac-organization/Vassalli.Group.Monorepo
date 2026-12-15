import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  authorizedDriversRepository,
  authorizedDriversSource,
} from "@app/modules/warehouse/infrastructure/services/warehouse-services/warehouse-corinto/authorizedDrivers.repository";
import { buildDriverAuthorizationStorageKey } from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-authorization.constants";
import { parseDriverAuthorizationExcel } from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-authorization.parser";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type {
  DriverAuthorizationContractContext,
  DriverAuthorizationList,
  DriverAuthorizationParseResult,
  DriverAuthorizationRecord,
} from "@app/modules/warehouse/ui/warehouse-corinto/types/driver-authorization.types";

type SaveAuthorizedDriversPayload = {
  file_name: string;
  records: DriverAuthorizationRecord[];
  contract_context?: DriverAuthorizationContractContext | null;
};

export const authorizedDriversQueryKey = (
  companyId: string,
  moduleCode: string,
) => ["authorized-drivers", companyId, moduleCode] as const;

/**
 * Lista de conductores autorizados de la bodega de Corinto.
 *
 * Se refresca automáticamente al montar, al volver a la pestaña y por sondeo
 * (modo API). En modo local también escucha el evento `storage` para reflejar
 * los cambios hechos desde otra pestaña del mismo navegador.
 */
export const useAuthorizedDrivers = () => {
  const companyId = useUserStore((state) => state.companyId);
  const moduleCode = useUserStore((state) => state.moduleCode);
  const queryClient = useQueryClient();

  const queryKey = authorizedDriversQueryKey(companyId, moduleCode);
  const enabled = Boolean(companyId && moduleCode);

  const GetAuthorizedDrivers = useQuery<
    DriverAuthorizationList | null,
    ApiErrorResponse
  >({
    queryKey,
    queryFn: () =>
      authorizedDriversRepository.getList({
        company_id: companyId,
        module_code: moduleCode,
      }),
    enabled,
    staleTime: 1000 * 30,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchInterval:
      authorizedDriversSource === "api" ? 1000 * 15 : false,
    retry: 1,
  });

  const SaveAuthorizedDrivers = useMutation<
    DriverAuthorizationList,
    ApiErrorResponse,
    SaveAuthorizedDriversPayload
  >({
    mutationFn: (payload) =>
      authorizedDriversRepository.saveList({
        company_id: companyId,
        module_code: moduleCode,
        file_name: payload.file_name,
        records: payload.records,
        contract_context: payload.contract_context ?? null,
      }),
    onSuccess: (list) => {
      queryClient.setQueryData(queryKey, list);
      void queryClient.invalidateQueries({ queryKey });
    },
    retry: 1,
  });

  const ClearAuthorizedDrivers = useMutation<void, ApiErrorResponse, void>({
    mutationFn: () =>
      authorizedDriversRepository.clearList({
        company_id: companyId,
        module_code: moduleCode,
      }),
    onSuccess: () => {
      queryClient.setQueryData(queryKey, null);
      void queryClient.invalidateQueries({ queryKey });
    },
    retry: 1,
  });

  useEffect(() => {
    if (authorizedDriversSource !== "local") return;

    const storageKey = buildDriverAuthorizationStorageKey(
      companyId,
      moduleCode,
    );

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== storageKey) return;
      void queryClient.invalidateQueries({
        queryKey: authorizedDriversQueryKey(companyId, moduleCode),
      });
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, [companyId, moduleCode, queryClient]);

  const parseFile = useCallback(
    (file: File): Promise<DriverAuthorizationParseResult> =>
      parseDriverAuthorizationExcel(file),
    [],
  );

  return {
    list: GetAuthorizedDrivers.data ?? null,
    isLoading: GetAuthorizedDrivers.isLoading,
    isFetching: GetAuthorizedDrivers.isFetching,
    source: authorizedDriversSource,
    refresh: GetAuthorizedDrivers.refetch,
    parseFile,
    SaveAuthorizedDrivers,
    ClearAuthorizedDrivers,
  };
};
