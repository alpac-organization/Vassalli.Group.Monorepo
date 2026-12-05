import { useQuery } from "@tanstack/react-query";

import { warehouseHttpHandler } from "@app/core/adapters";
import { InventoryReturnsServices } from "@app/modules/Inventory/infrastructure/services/inventory-returns-services";

import type {
  GetInventoryReturnDetailRequest,
  GetInventoryReturnsRequest,
} from "@app/modules/Inventory/domain/api-contract/requests/inventory-returns.request";

const inventoryReturnsServices = new InventoryReturnsServices(warehouseHttpHandler);

export const useInventoryReturns = (payload?: GetInventoryReturnsRequest) => {
  const GetInventoryReturnsQuery = useQuery({
    queryKey: ["inventory-returns", payload],
    queryFn: () => inventoryReturnsServices.GetInventoryReturns(payload!),
    enabled: Boolean(payload?.company_id && payload?.module_code),
  });

  return { GetInventoryReturnsQuery };
};

export const useInventoryReturnDetail = (payload?: GetInventoryReturnDetailRequest) => {
  const GetInventoryReturnDetailQuery = useQuery({
    queryKey: ["inventory-return-detail", payload],
    queryFn: () => inventoryReturnsServices.GetInventoryReturnDetail(payload!),
    enabled: Boolean(
      payload?.company_id && payload?.module_code && payload?.inventory_return_id,
    ),
  });

  return { GetInventoryReturnDetailQuery };
};
