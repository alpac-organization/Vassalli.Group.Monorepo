export type KardexMovementTypeEnum =
   | "Buys"
   | "Exit"
   | "Returns"
   | "InitialKardex"
   | "AdjustmentEntry"
   | "AdjustmentExit";

export interface KardexMovementTypeEnumValues {
   value: number;
   label: string;
}

export const KardexMovementType : Record<KardexMovementTypeEnum, KardexMovementTypeEnumValues> = {
   Buys: {
      value: 1,
      label: "Compra",
   },
   Exit: {
      value: 2,
      label: "Salida",
   },
   Returns: {
      value: 3,
      label: "Devolución"
   },
   InitialKardex: {
      value: 4,
      label: "Kardex Inicial"
   },
   AdjustmentEntry: {
      value: 5,
      label: "Ajuste Entrada"
   },
   AdjustmentExit: {
      value: 6,
      label: "Ajuste Salida"
   }
} as const;
