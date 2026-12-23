import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { EnumType } from "@app/shared/types/enum.type";

type PurchaseRequestDestinationEnumType = EnumType & {
	textValue: string;
};

export const PurchaseRequestDestinationEnum = {
	Administrative: { value: 0, label: "Administrativo", textValue: "Administrative" },
	Operational: { value: 1, label: "Operacional", textValue: "Operational" },
} as const satisfies Record<string, PurchaseRequestDestinationEnumType>;

export type PurchaseRequestDestinationEnum =
	(typeof PurchaseRequestDestinationEnum)[keyof typeof PurchaseRequestDestinationEnum];

export const PurchaseRequestDestinationOptions = Object.values(
	PurchaseRequestDestinationEnum,
);

export type PurchaseRequestDestinationType =
	(typeof PurchaseRequestDestinationEnum)[keyof typeof PurchaseRequestDestinationEnum]["textValue"];

const productUsageTypeByDestination = {
	Administrative: "Administrative",
	Operational: "Operational",
} as const satisfies Partial<Record<PurchaseRequestDestinationType, ProductUsageType>>;

export const getProductUsageTypeByDestination = (
	destination: string | null | undefined,
): ProductUsageType | undefined => {
	if (destination === "Administrative" || destination === "Operational") {
		return productUsageTypeByDestination[destination];
	}

	return undefined;
};
