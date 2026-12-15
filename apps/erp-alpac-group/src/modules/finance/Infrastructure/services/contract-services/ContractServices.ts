import { cleanParams } from "@app/shared/utils/object.utils";

import type { IHttpHandler } from "@app/core/ports";
import type { IContractServices, GetContractFileRequest } from "@app/modules/finance/application/interfaces/IContractServices";
import type { ContractDto, GetContractsResponse } from "@app/modules/finance/domain/ApiContract/Responses/contract-responses/get-contracts.response";
import type { GetContractsRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/get-contracts.request";
import type { CreateContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/create-contract.request";
import type { PatchContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/patch-contract.request";
import type { DeleteContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/delete-contract.request";

/**
 * El listado se filtra y pagina en el cliente, por lo que se solicita una
 * página amplia mientras el backend no exponga esos parámetros.
 */
const CONTRACTS_PAGE_SIZE = 500;

/**
 * Implementación HTTP de la gestión de contratos.
 *
 * Endpoints propuestos (pendientes en el backend):
 * - GET    companies/{company_id}/modules/{module_code}/contracts
 * - POST   companies/{company_id}/modules/{module_code}/contracts
 * - PATCH  companies/{company_id}/modules/{module_code}/contracts/{contract_id}
 * - DELETE companies/{company_id}/modules/{module_code}/contracts/{contract_id}
 */
export class ContractServices implements IContractServices {
  private readonly apiHandler: IHttpHandler;

  constructor(apiHandler: IHttpHandler) {
    this.apiHandler = apiHandler;
  }

  public async GetContracts({
    company_id,
    module_code,
  }: GetContractsRequest): Promise<GetContractsResponse> {
    const url = `/companies/${company_id}/modules/${module_code}/contracts`;

    return await this.apiHandler.get<GetContractsResponse>(url, {
      params: { page_number: 1, page_size: CONTRACTS_PAGE_SIZE },
    });
  }

  public async CreateContract({
    company_id,
    module_code,
    ...rest
  }: CreateContractRequest): Promise<ContractDto> {
    const url = `/companies/${company_id}/modules/${module_code}/contracts`;

    return await this.apiHandler.post<ContractDto>(url, cleanParams(rest));
  }

  public async PatchContract({
    company_id,
    module_code,
    contract_id,
    ...rest
  }: PatchContractRequest): Promise<ContractDto> {
    const url = `/companies/${company_id}/modules/${module_code}/contracts/${contract_id}`;

    return await this.apiHandler.patch<ContractDto>(url, cleanParams(rest));
  }

  public async DeleteContract({
    company_id,
    module_code,
    contract_id,
  }: DeleteContractRequest): Promise<void> {
    const url = `/companies/${company_id}/modules/${module_code}/contracts/${contract_id}`;

    await this.apiHandler.delete<void>(url);
  }

  public async GetContractFile({
    company_id,
    module_code,
    contract_id,
  }: GetContractFileRequest): Promise<Blob | null> {
    const response = await this.GetContracts({ company_id, module_code });
    const fileUrl = response.data.find(
      (contract) => contract.contract_id === contract_id,
    )?.document?.file_url;

    if (!fileUrl) return null;

    const fileResponse = await fetch(fileUrl);
    return fileResponse.ok ? fileResponse.blob() : null;
  }
}
