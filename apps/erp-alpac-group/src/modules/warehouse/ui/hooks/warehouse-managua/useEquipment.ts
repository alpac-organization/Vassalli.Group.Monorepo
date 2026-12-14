import { useEquipmentCatalog } from "@app/shared/hooks/useEquipmentCatalog";
import type { GetEquipmentRequest } from "@app/shared/services/equipment";

export const useEquipment = (payload: GetEquipmentRequest | null) => {
   const { equipmentsQuery } = useEquipmentCatalog(payload);

   return {
      GetEquipments: equipmentsQuery,
   };
};
