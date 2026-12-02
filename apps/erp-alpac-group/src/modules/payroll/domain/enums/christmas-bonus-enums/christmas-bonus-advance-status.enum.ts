import type { EnumType } from "@app/shared/types/enum.type";

export const ChristmasBonusAdvanceStatusEnum = {
	Pending: { value: 1, label: "Pendiente" },
	Approved: { value: 2, label: "Aprobado" },
	Paid: { value: 3, label: "Pagado" },
	Cancelled: { value: 4, label: "Cancelado" },
} as const satisfies Record<string, EnumType>;

export type ChristmasBonusAdvanceStatusEnum =
	(typeof ChristmasBonusAdvanceStatusEnum)[keyof typeof ChristmasBonusAdvanceStatusEnum];

export type ChristmasBonusAdvanceStatusEnumMap =
	keyof typeof ChristmasBonusAdvanceStatusEnum;
