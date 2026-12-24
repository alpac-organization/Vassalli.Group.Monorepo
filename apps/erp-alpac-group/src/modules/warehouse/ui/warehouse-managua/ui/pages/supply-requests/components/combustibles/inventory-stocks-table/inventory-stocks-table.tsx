import { useCallback, useState } from "react";
import { Badges, DataTable, Pagination } from "@alpac/design-system";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useInventoryStocks } from "@app/modules/Inventory/ui/hooks/useInventoryStocks";

import type { TableColumn } from "@alpac/design-system";
import type { InventoryStockData } from "@app/modules/Inventory/domain/api-contract/responses/inventory-stocks.response";
import type { StockControlFilters } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.types";
import { DEFAULT_STOCK_FILTERS } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";

const resolveStockBadge = (item: InventoryStockData) => {
  if (item.available_quantity <= 0) {
    return {
      label: "Sin existencias",
      className:
        "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
    };
  }

  if (item.minimum_stock > 0 && item.available_quantity < item.minimum_stock) {
    return {
      label: "Bajo stock",
      className:
        "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
    };
  }

  if (
    item.maximum_stock != null &&
    item.maximum_stock > 0 &&
    item.available_quantity > item.maximum_stock
  ) {
    return {
      label: "Sobre stock",
      className:
        "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800",
    };
  }

  return {
    label: "Normal",
    className:
      "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  };
};

const columns: TableColumn<InventoryStockData>[] = [
  {
    key: "product_name",
    label: "Producto",
    render(item) {
      return <span>{item.product_information?.product_name}</span>;
    },
  },
  {
    key: "unit",
    label: "Unidad de medida",
    render(item) {
      return (
        <Badges
          color="info"
          className="bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
          label={item.product_information?.unit_measure_information?.name ?? "—"}
        />
      );
    },
  },
  {
    key: "available_quantity",
    label: "Existencia",
    render(item) {
      return (
        <span className="font-medium text-slate-800 dark:text-slate-100">
          {item.available_quantity}
        </span>
      );
    },
  },
  {
    key: "minimum_stock",
    label: "Stock mín.",
    render(item) {
      return <span>{item.minimum_stock}</span>;
    },
  },
  {
    key: "maximum_stock",
    label: "Stock máx.",
    render(item) {
      return <span>{item.maximum_stock ?? "—"}</span>;
    },
  },
  {
    key: "status",
    label: "Estado",
    render(item) {
      const badge = resolveStockBadge(item);
      return <Badges color="info" className={badge.className} label={badge.label} />;
    },
  },
];

export function InventoryStocksTable({ isFuel = true, isMaterial }: { isFuel?: boolean; isMaterial?: boolean }) {
  const { companyId, moduleCode, costCenterId } = useUserStore();

  const [filters, setFilters] = useState<StockControlFilters>({
    ...DEFAULT_STOCK_FILTERS,
    page_number: 1,
  });

  const { GetInventoryStocksQuery } = useInventoryStocks({
    payloadGetInventoryStocksRequest:
      companyId && moduleCode
        ? {
            company_id: companyId,
            module_code: moduleCode,
            category_id: filters.category_id || undefined,
            product_code: filters.product_code || undefined,
            product_name: filters.product_name || undefined,
            branch_id: filters.branch_id || undefined,
            cost_center_id: costCenterId || filters.cost_center_id || undefined,
            page_number: filters.page_number ?? 1,
            page_size: filters.page_size ?? 10,
            is_fuel: isFuel,
            is_material: isMaterial,
          }
        : undefined,
  });

  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      page_number: page,
    }));
  }, []);

  const { data, isPending, isFetching } = GetInventoryStocksQuery;

  return (
    <div className="flex flex-col gap-4 min-w-0">
      <DataTable
        isLoading={isPending || isFetching}
        title="Existencias y niveles de stock"
        data={data?.data ?? []}
        columns={columns}
        pagination={
          <Pagination
            pageSize={data?.page_size ?? 0}
            totalRecords={data?.total ?? 0}
            currentPage={data?.page_number ?? 0}
            onPageChange={handlePageChange}
          />
        }
      />
    </div>
  );
}

export default InventoryStocksTable;
