import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { contractServices } from "@app/modules/finance/infrastructure/services/contract-services/contractServices.factory";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetContractFileRequest } from "@app/modules/finance/application/interfaces/IContractServices";
import type { ContractDto, GetContractsResponse } from "@app/modules/finance/domain/ApiContract/Responses/contract-responses/get-contracts.response";
import type { GetContractsRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/get-contracts.request";
import type { CreateContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/create-contract.request";
import type { PatchContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/patch-contract.request";
import type { DeleteContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/delete-contract.request";

export const contractKeys = {
  all: ["contracts"] as const,
  list: (payload: GetContractsRequest) =>
    [...contractKeys.all, "list", payload] as const,
  file: (payload: GetContractFileRequest) =>
    [...contractKeys.all, "file", payload] as const,
};

export const useContracts = () => {
  const queryClient = useQueryClient();

  const GetContracts = (payload: GetContractsRequest) =>
    useQuery<GetContractsResponse, ApiErrorResponse>({
      queryKey: contractKeys.list(payload),
      queryFn: () => contractServices.GetContracts(payload),
      enabled: !!payload.company_id && !!payload.module_code,
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const GetContractFile = (
    payload: GetContractFileRequest,
    options?: { enabled?: boolean },
  ) =>
    useQuery<Blob | null, ApiErrorResponse>({
      queryKey: contractKeys.file(payload),
      queryFn: () => contractServices.GetContractFile(payload),
      enabled:
        options?.enabled ??
        (!!payload.company_id &&
          !!payload.module_code &&
          !!payload.contract_id),
      staleTime: Number.POSITIVE_INFINITY,
      retry: 1,
    });

  const CreateContract = useMutation<
    ContractDto,
    ApiErrorResponse,
    CreateContractRequest
  >({
    mutationFn: (payload) => contractServices.CreateContract(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
  });

  const PatchContract = useMutation<
    ContractDto,
    ApiErrorResponse,
    PatchContractRequest
  >({
    mutationFn: (payload) => contractServices.PatchContract(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
  });

  const DeleteContract = useMutation<
    void,
    ApiErrorResponse,
    DeleteContractRequest
  >({
    mutationFn: (payload) => contractServices.DeleteContract(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
  });

  return {
    GetContracts,
    GetContractFile,
    CreateContract,
    PatchContract,
    DeleteContract,
  };
};
