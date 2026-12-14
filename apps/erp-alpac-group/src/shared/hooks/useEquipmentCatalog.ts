import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import {
   equipmentService,
   type GetEquipmentRequest,
   type PagedEquipmentResponse,
} from "@app/shared/services/equipment";

export interface UseEquipmentCatalogOptions {
   enabled?: boolean;
}

export const EQUIPMENT_CATALOG_QUERY_KEY = "equipment-catalog";

export const useEquipmentCatalog = (
   payload: GetEquipmentRequest | null,
   options?: UseEquipmentCatalogOptions,
) => {
   const isEnabled =
      (options?.enabled ?? true) &&
      Boolean(payload?.company_id && payload?.module_code);

   const equipmentsQuery = useQuery<PagedEquipmentResponse, ApiErrorResponse>({
      queryKey: [EQUIPMENT_CATALOG_QUERY_KEY, payload],
      queryFn: () => equipmentService.getEquipments(payload as GetEquipmentRequest),
      enabled: isEnabled,
      staleTime: 1000 * 60 * 2,
      placeholderData: keepPreviousData,
      refetchOnWindowFocus: false,
      retry: 1,
   });

   return {
      equipmentsQuery,
      equipments: equipmentsQuery.data?.data ?? [],
      totalRecords: equipmentsQuery.data?.total ?? 0,
      isLoading: equipmentsQuery.isPending || equipmentsQuery.isFetching,
   };
};
