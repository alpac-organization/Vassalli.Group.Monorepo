import type { EnumType } from "@app/shared/types/enum.type";

export const ChristmasBonusSettlementStatusEnum = {
	Calculated: { value: 1, label: "Calculada" },
	Paid: { value: 2, label: "Pagada" },
} as const satisfies Record<string, EnumType>;

export type ChristmasBonusSettlementStatusEnum =
	(typeof ChristmasBonusSettlementStatusEnum)[keyof typeof ChristmasBonusSettlementStatusEnum];

export type ChristmasBonusSettlementStatusEnumMap =
	keyof typeof ChristmasBonusSettlementStatusEnum;
