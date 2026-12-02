import type { EnumType } from "@app/shared/types/enum.type";

export const ChristmasBonusSettlementTypeEnum = {
	Annual: { value: 1, label: "Anual" },
	EmploymentTermination: { value: 2, label: "Por Terminación" },
} as const satisfies Record<string, EnumType>;

export type ChristmasBonusSettlementTypeEnum =
	(typeof ChristmasBonusSettlementTypeEnum)[keyof typeof ChristmasBonusSettlementTypeEnum];

export type ChristmasBonusSettlementTypeEnumMap =
	keyof typeof ChristmasBonusSettlementTypeEnum;
