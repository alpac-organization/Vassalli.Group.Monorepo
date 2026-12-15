import type { ContractDto } from "@app/modules/finance/domain/ApiContract/Responses/contract-responses/get-contracts.response";

/** Contrato persistido en el navegador, con su empresa y módulo. */
export interface StoredContract extends ContractDto {
  company_id: string;
  module_code: string;
}

export interface StoredContractFile {
  contract_id: string;
  blob: Blob;
}

const DB_NAME = "erp-finance-contracts";
const DB_VERSION = 1;
const CONTRACTS_STORE = "contracts";
const FILES_STORE = "files";

let dbPromise: Promise<IDBDatabase> | null = null;

const openDatabase = (): Promise<IDBDatabase> => {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("IndexedDB no está disponible en este navegador."),
    );
  }

  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;

        if (!database.objectStoreNames.contains(CONTRACTS_STORE)) {
          database.createObjectStore(CONTRACTS_STORE, {
            keyPath: "contract_id",
          });
        }

        if (!database.objectStoreNames.contains(FILES_STORE)) {
          database.createObjectStore(FILES_STORE, { keyPath: "contract_id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(
          request.error ?? new Error("No se pudo abrir el almacenamiento local."),
        );
    });
  }

  return dbPromise;
};

const runRequest = async <T>(
  storeName: string,
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const database = await openDatabase();

  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        request.error ?? new Error("No se pudo leer el almacenamiento local."),
      );
  });
};

export const getAllStoredContracts = (): Promise<StoredContract[]> =>
  runRequest<StoredContract[]>(CONTRACTS_STORE, "readonly", (store) =>
    store.getAll(),
  );

export const putStoredContract = async (
  contract: StoredContract,
): Promise<void> => {
  await runRequest<IDBValidKey>(CONTRACTS_STORE, "readwrite", (store) =>
    store.put(contract),
  );
};

export const deleteStoredContract = async (
  contractId: string,
): Promise<void> => {
  await runRequest<undefined>(CONTRACTS_STORE, "readwrite", (store) =>
    store.delete(contractId),
  );
};

export const putStoredContractFile = async (
  file: StoredContractFile,
): Promise<void> => {
  await runRequest<IDBValidKey>(FILES_STORE, "readwrite", (store) =>
    store.put(file),
  );
};

export const getStoredContractFile = (
  contractId: string,
): Promise<StoredContractFile | undefined> =>
  runRequest<StoredContractFile | undefined>(FILES_STORE, "readonly", (store) =>
    store.get(contractId),
  );

export const deleteStoredContractFile = async (
  contractId: string,
): Promise<void> => {
  await runRequest<undefined>(FILES_STORE, "readwrite", (store) =>
    store.delete(contractId),
  );
};
