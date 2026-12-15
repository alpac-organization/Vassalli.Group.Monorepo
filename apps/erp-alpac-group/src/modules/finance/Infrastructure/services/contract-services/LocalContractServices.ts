import {
  deleteStoredContract,
  deleteStoredContractFile,
  getAllStoredContracts,
  getStoredContractFile,
  putStoredContract,
  putStoredContractFile,
} from "@app/modules/finance/infrastructure/services/contract-services/local-contract.db";

import type { IContractServices, GetContractFileRequest } from "@app/modules/finance/application/interfaces/IContractServices";
import type { ContractDto, GetContractsResponse, ContractDocumentDto } from "@app/modules/finance/domain/ApiContract/Responses/contract-responses/get-contracts.response";
import type { GetContractsRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/get-contracts.request";
import type { CreateContractRequest, ContractDocumentInput } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/create-contract.request";
import type { PatchContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/patch-contract.request";
import type { DeleteContractRequest } from "@app/modules/finance/domain/ApiContract/Requests/contract-requests/delete-contract.request";
import type { StoredContract } from "@app/modules/finance/infrastructure/services/contract-services/local-contract.db";

const base64ToBlob = (base64: string, contentType: string): Blob => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new Blob([bytes], { type: contentType });
};

const buildDocument = (
  input: ContractDocumentInput,
  uploadedAt: string,
): ContractDocumentDto => ({
  file_name: input.file_name,
  content_type: input.content_type,
  size_bytes: input.size_bytes,
  uploaded_at: uploadedAt,
  file_url: null,
});

const toContractDto = (stored: StoredContract): ContractDto => ({
  contract_id: stored.contract_id,
  contract_number: stored.contract_number,
  customer_id: stored.customer_id,
  customer_name: stored.customer_name,
  start_date: stored.start_date,
  end_date: stored.end_date,
  amount: stored.amount,
  currency: stored.currency,
  payment_frequency: stored.payment_frequency,
  notes: stored.notes,
  is_terminated: stored.is_terminated,
  document: stored.document,
  created_at: stored.created_at,
  updated_at: stored.updated_at,
});

/**
 * Implementación local (IndexedDB) de la gestión de contratos.
 *
 * Guarda metadatos y el PDF por separado para no cargar los archivos al listar.
 * Sirve como respaldo mientras el API no exponga el endpoint de contratos; los
 * datos solo existen en el navegador donde se registraron.
 */
export class LocalContractServices implements IContractServices {
  public async GetContracts({
    company_id,
    module_code,
  }: GetContractsRequest): Promise<GetContractsResponse> {
    const stored = await getAllStoredContracts();

    const data = stored
      .filter(
        (contract) =>
          contract.company_id === company_id &&
          contract.module_code === module_code,
      )
      .sort((first, second) =>
        second.created_at.localeCompare(first.created_at),
      )
      .map(toContractDto);

    return {
      data,
      page_number: 1,
      page_size: data.length,
      total: data.length,
    };
  }

  public async CreateContract(
    payload: CreateContractRequest,
  ): Promise<ContractDto> {
    const {
      company_id,
      module_code,
      document,
      notes,
      is_terminated,
      ...rest
    } = payload;

    if (!document) {
      throw new Error("El contrato debe incluir el PDF firmado.");
    }

    const now = new Date().toISOString();
    const contractId = crypto.randomUUID();

    const stored: StoredContract = {
      ...rest,
      contract_id: contractId,
      notes: notes ?? null,
      is_terminated: is_terminated ?? false,
      document: buildDocument(document, now),
      created_at: now,
      updated_at: now,
      company_id,
      module_code,
    };

    await putStoredContractFile({
      contract_id: contractId,
      blob: base64ToBlob(document.file_base64, document.content_type),
    });
    await putStoredContract(stored);

    return toContractDto(stored);
  }

  public async PatchContract(
    payload: PatchContractRequest,
  ): Promise<ContractDto> {
    const stored = await getAllStoredContracts();
    const current = stored.find(
      (contract) =>
        contract.contract_id === payload.contract_id &&
        contract.company_id === payload.company_id &&
        contract.module_code === payload.module_code,
    );

    if (!current) {
      throw new Error("El contrato ya no existe.");
    }

    const now = new Date().toISOString();
    const updated: StoredContract = {
      ...current,
      contract_number: payload.contract_number ?? current.contract_number,
      customer_id: payload.customer_id ?? current.customer_id,
      customer_name: payload.customer_name ?? current.customer_name,
      start_date: payload.start_date ?? current.start_date,
      end_date: payload.end_date ?? current.end_date,
      amount: payload.amount ?? current.amount,
      currency: payload.currency ?? current.currency,
      payment_frequency:
        payload.payment_frequency ?? current.payment_frequency,
      notes: payload.notes === undefined ? current.notes : payload.notes,
      is_terminated: payload.is_terminated ?? current.is_terminated,
      document: current.document,
      updated_at: now,
    };

    if (payload.document) {
      updated.document = buildDocument(payload.document, now);
      await putStoredContractFile({
        contract_id: updated.contract_id,
        blob: base64ToBlob(
          payload.document.file_base64,
          payload.document.content_type,
        ),
      });
    }

    await putStoredContract(updated);

    return toContractDto(updated);
  }

  public async DeleteContract({
    contract_id,
  }: DeleteContractRequest): Promise<void> {
    await deleteStoredContract(contract_id);
    await deleteStoredContractFile(contract_id);
  }

  public async GetContractFile({
    contract_id,
  }: GetContractFileRequest): Promise<Blob | null> {
    const file = await getStoredContractFile(contract_id);
    return file?.blob ?? null;
  }
}
