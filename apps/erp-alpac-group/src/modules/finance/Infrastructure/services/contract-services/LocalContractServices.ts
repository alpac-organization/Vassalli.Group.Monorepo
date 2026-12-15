import {
  deleteStoredContract,
  deleteStoredContractFile,
  getAllStoredContracts,
  getStoredContractFile,
  putStoredContract,
  putStoredContractFile,
} from "@app/modules/finance/Infrastructure/services/contract-services/local-contract.db";

import type { IContractServices, GetContractFileRequest } from "@app/modules/finance/Application/interfaces/IContractServices";
import type { ContractDto, GetContractsResponse, ContractDocumentDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type { GetContractsRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/get-contracts.request";
import type { CreateContractRequest, ContractDocumentInput } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/create-contract.request";
import type { PatchContractRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/patch-contract.request";
import type { DeleteContractRequest } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/delete-contract.request";
import type { StoredContract } from "@app/modules/finance/Infrastructure/services/contract-services/local-contract.db";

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
  warehouse_id: stored.warehouse_id ?? null,
  warehouse_name: stored.warehouse_name ?? null,
  product_to_store: stored.product_to_store ?? null,
  product_presentation: stored.product_presentation ?? null,
  tons_to_receive: stored.tons_to_receive ?? null,
  start_date: stored.start_date,
  end_date: stored.end_date,
  amount: stored.amount,
  currency: stored.currency,
  payment_frequency: stored.payment_frequency,
  notes: stored.notes,
  is_terminated: stored.is_terminated,
  is_sublease: stored.is_sublease ?? false,
  authorization_status: stored.authorization_status ?? "draft",
  authorization_sent_at: stored.authorization_sent_at ?? null,
  authorization_reviewed_at: stored.authorization_reviewed_at ?? null,
  authorization_notes: stored.authorization_notes ?? null,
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
      warehouse_id: rest.warehouse_id ?? null,
      warehouse_name: rest.warehouse_name ?? null,
      product_to_store: rest.product_to_store ?? null,
      product_presentation: rest.product_presentation ?? null,
      tons_to_receive: rest.tons_to_receive ?? null,
      notes: notes ?? null,
      is_terminated: is_terminated ?? false,
      is_sublease: rest.is_sublease ?? false,
      authorization_status: rest.authorization_status ?? "draft",
      authorization_sent_at: rest.authorization_sent_at ?? null,
      authorization_reviewed_at: rest.authorization_reviewed_at ?? null,
      authorization_notes: rest.authorization_notes ?? null,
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
      warehouse_id:
        payload.warehouse_id === undefined
          ? (current.warehouse_id ?? null)
          : payload.warehouse_id,
      warehouse_name:
        payload.warehouse_name === undefined
          ? (current.warehouse_name ?? null)
          : payload.warehouse_name,
      product_to_store:
        payload.product_to_store === undefined
          ? (current.product_to_store ?? null)
          : payload.product_to_store,
      product_presentation:
        payload.product_presentation === undefined
          ? (current.product_presentation ?? null)
          : payload.product_presentation,
      tons_to_receive:
        payload.tons_to_receive === undefined
          ? (current.tons_to_receive ?? null)
          : payload.tons_to_receive,
      start_date: payload.start_date ?? current.start_date,
      end_date: payload.end_date ?? current.end_date,
      amount: payload.amount ?? current.amount,
      currency: payload.currency ?? current.currency,
      payment_frequency:
        payload.payment_frequency ?? current.payment_frequency,
      notes: payload.notes === undefined ? current.notes : payload.notes,
      is_terminated: payload.is_terminated ?? current.is_terminated,
      is_sublease: payload.is_sublease ?? current.is_sublease ?? false,
      authorization_status:
        payload.authorization_status ?? current.authorization_status ?? "draft",
      authorization_sent_at:
        payload.authorization_sent_at === undefined
          ? (current.authorization_sent_at ?? null)
          : payload.authorization_sent_at,
      authorization_reviewed_at:
        payload.authorization_reviewed_at === undefined
          ? (current.authorization_reviewed_at ?? null)
          : payload.authorization_reviewed_at,
      authorization_notes:
        payload.authorization_notes === undefined
          ? (current.authorization_notes ?? null)
          : payload.authorization_notes,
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
