import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import {
   equipmentService,
   type EquipmentTypeDto,
   type GetEquipmentRequest,
   type PagedEquipmentResponse,
} from "@app/shared/services/equipment";

export interface UseEquipmentCatalogOptions {
   enabled?: boolean;
}

export const EQUIPMENT_CATALOG_QUERY_KEY = "equipment-catalog";
export const EQUIPMENT_TYPES_QUERY_KEY = "equipment-types";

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

export const useEquipmentTypes = (
   payload: BaseRequest | null,
   options?: UseEquipmentCatalogOptions,
) => {
   const isEnabled =
      (options?.enabled ?? true) &&
      Boolean(payload?.company_id && payload?.module_code);

   const equipmentTypesQuery = useQuery<EquipmentTypeDto[], ApiErrorResponse>({
      queryKey: [EQUIPMENT_TYPES_QUERY_KEY, payload?.company_id, payload?.module_code],
      queryFn: () => equipmentService.getEquipmentTypes(payload as BaseRequest),
      enabled: isEnabled,
      staleTime: 1000 * 60 * 10,
      refetchOnWindowFocus: false,
      retry: 1,
   });

   return {
      equipmentTypesQuery,
      equipmentTypes: equipmentTypesQuery.data ?? [],
      isLoading: equipmentTypesQuery.isPending || equipmentTypesQuery.isFetching,
   };
};
