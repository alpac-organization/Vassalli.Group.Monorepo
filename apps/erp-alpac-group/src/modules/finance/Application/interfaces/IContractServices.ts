import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ContractDto, GetContractsResponse } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type { GetContractsRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/get-contracts.request";
import type { CreateContractRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/create-contract.request";
import type { PatchContractRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/patch-contract.request";
import type { DeleteContractRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/delete-contract.request";

export interface GetContractFileRequest extends BaseRequest {
  contract_id: string;
}

/**
 * @description Contrato de los servicios de gestión de contratos.
 */
export interface IContractServices {
  GetContracts(payload: GetContractsRequest): Promise<GetContractsResponse>;
  CreateContract(payload: CreateContractRequest): Promise<ContractDto>;
  PatchContract(payload: PatchContractRequest): Promise<ContractDto>;
  DeleteContract(payload: DeleteContractRequest): Promise<void>;
  GetContractFile(payload: GetContractFileRequest): Promise<Blob | null>;
}
