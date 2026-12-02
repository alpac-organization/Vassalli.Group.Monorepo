import type { EnumType } from "@app/shared/types/enum.type";

export const ChristmasBonusSalaryTypeEnum = {
	Fixed: { value: 1, label: "Fijo" },
	Variable: { value: 2, label: "Variable" },
	ProfessionalServices: { value: 3, label: "Servicios profesionales" },
} as const satisfies Record<string, EnumType>;

export type ChristmasBonusSalaryTypeEnum =
	(typeof ChristmasBonusSalaryTypeEnum)[keyof typeof ChristmasBonusSalaryTypeEnum];

export type ChristmasBonusSalaryTypeEnumMap =
	keyof typeof ChristmasBonusSalaryTypeEnum;
