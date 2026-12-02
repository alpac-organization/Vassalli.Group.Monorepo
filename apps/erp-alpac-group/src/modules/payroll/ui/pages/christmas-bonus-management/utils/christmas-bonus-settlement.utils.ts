import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";

export const isSettlementPayable = (
  settlement: Pick<ChristmasBonusSettlementDto, "status" | "type">,
): boolean => settlement.status === "Calculated" && settlement.type === "Annual";

export type SkippedGroup = {
  key: string;
  reason: string;
  names: string[];
};

type SkippedItemLike = {
  name: string | null;
  reason: string;
  error_code: string;
};

export const groupSkippedItems = (items: SkippedItemLike[]): SkippedGroup[] => {
  const groups = new Map<string, SkippedGroup>();

  items.forEach((item) => {
    const group = groups.get(item.error_code) ?? {
      key: item.error_code,
      reason: item.reason,
      names: [],
    };
    group.names.push(item.name?.trim() || "Colaborador sin nombre");
    groups.set(item.error_code, group);
  });

  return [...groups.values()];
};
