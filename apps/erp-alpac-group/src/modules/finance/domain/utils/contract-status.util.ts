import { ContractStatus } from "../enums/contract-status.enum";

import type { ContractStatusType } from "../enums/contract-status.enum";

/** Días de anticipación con los que un contrato pasa a "Por vencer". */
export const CONTRACT_EXPIRING_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Convierte `YYYY-MM-DD` en milisegundos UTC (evita desfases de zona). */
const parseDateOnly = (value: string): number => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!match) return Number.NaN;

  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

export const todayAsDateOnly = (today: Date = new Date()): number =>
  Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());

export interface ContractStatusSource {
  end_date: string;
  is_terminated: boolean;
}

/**
 * Días restantes hasta el vencimiento. Negativo si ya venció.
 * Devuelve `null` cuando la fecha no es válida.
 */
export const daysUntilExpiration = (
  contract: Pick<ContractStatusSource, "end_date">,
  today: Date = new Date(),
): number | null => {
  const end = parseDateOnly(contract.end_date);
  if (Number.isNaN(end)) return null;

  return Math.round((end - todayAsDateOnly(today)) / DAY_MS);
};

/**
 * Estado visible del contrato.
 *
 * Reglas:
 * - `is_terminated` → Finalizado.
 * - Vencido si la fecha fin ya pasó.
 * - Por vencer si faltan `CONTRACT_EXPIRING_DAYS` días o menos.
 * - Vigente en el resto de casos.
 */
export const resolveContractStatus = (
  contract: ContractStatusSource,
  today: Date = new Date(),
): ContractStatusType => {
  if (contract.is_terminated) return ContractStatus.Terminated.stringValue;

  const remainingDays = daysUntilExpiration(contract, today);

  if (remainingDays === null) return ContractStatus.Active.stringValue;
  if (remainingDays < 0) return ContractStatus.Expired.stringValue;
  if (remainingDays <= CONTRACT_EXPIRING_DAYS) {
    return ContractStatus.Expiring.stringValue;
  }

  return ContractStatus.Active.stringValue;
};
