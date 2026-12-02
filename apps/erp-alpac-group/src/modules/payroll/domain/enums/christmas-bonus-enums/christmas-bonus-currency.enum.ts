import type { EnumType } from "@app/shared/types/enum.type";

export const ChristmasBonusCurrencyEnum = {
	NIO: { value: 1, label: "Córdobas (C$)" },
	USD: { value: 2, label: "Dólares (US$)" },
} as const satisfies Record<string, EnumType>;

export type ChristmasBonusCurrencyEnum =
	(typeof ChristmasBonusCurrencyEnum)[keyof typeof ChristmasBonusCurrencyEnum];

export type ChristmasBonusCurrencyEnumMap =
	keyof typeof ChristmasBonusCurrencyEnum;
