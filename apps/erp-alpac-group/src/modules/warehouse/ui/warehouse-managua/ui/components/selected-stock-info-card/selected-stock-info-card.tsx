import { Badges } from "@alpac/design-system";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";

interface SelectedStockInfoCardProps {
  stock: InventoryStockDto;
  requestedQuantity?: number;
  variant?: "surface" | "inline";
}

function resolveStockBadge(stock: InventoryStockDto) {
  if (stock.available_quantity <= 0) {
    return {
      label: "Sin existencias",
      className:
        "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
    };
  }

  if (stock.minimum_stock > 0 && stock.available_quantity < stock.minimum_stock) {
    return {
      label: "Bajo stock",
      className:
        "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
    };
  }

  if (
    stock.maximum_stock != null &&
    stock.maximum_stock > 0 &&
    stock.available_quantity > stock.maximum_stock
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
}

export function SelectedStockInfoCard({
  stock,
  requestedQuantity,
  variant = "surface",
}: SelectedStockInfoCardProps) {
  const badge = resolveStockBadge(stock);
  const unit =
    stock.product_information?.unit_measure_information?.name?.trim() ||
    stock.product_information?.unit_measure_information?.symbol?.trim() ||
    "";
  const categoryName = stock.product_information?.category_information?.name?.trim();
  const exceedsAvailable = Boolean(
    requestedQuantity != null &&
      Number.isFinite(requestedQuantity) &&
      requestedQuantity > 0 &&
      requestedQuantity > stock.available_quantity,
  );

  const containerClassName =
    variant === "inline"
      ? "flex flex-col gap-1"
      : "flex flex-col gap-1 rounded-md bg-slate-100/70 px-3 py-2 dark:bg-white/[0.04]";

  return (
    <div className={containerClassName}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {stock.product_information?.product_name?.trim() || "Stock seleccionado"}
          </span>
          {categoryName ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              · {categoryName}
            </span>
          ) : null}
          <Badges color="info" className={badge.className} label={badge.label} />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Existencia:{" "}
            <strong
              className={
                exceedsAvailable
                  ? "font-semibold text-red-600 dark:text-red-400"
                  : "font-semibold text-slate-800 dark:text-slate-100"
              }
            >
              {stock.available_quantity}
              {unit ? ` ${unit}` : ""}
            </strong>
          </span>
          <span>
            Mín.:{" "}
            <strong className="font-medium text-slate-700 dark:text-slate-200">
              {stock.minimum_stock}
              {unit ? ` ${unit}` : ""}
            </strong>
          </span>
          <span>
            Máx.:{" "}
            <strong className="font-medium text-slate-700 dark:text-slate-200">
              {stock.maximum_stock != null
                ? `${stock.maximum_stock}${unit ? ` ${unit}` : ""}`
                : "—"}
            </strong>
          </span>
        </div>
      </div>

      {exceedsAvailable ? (
        <span className="text-xs font-medium text-red-600 dark:text-red-400">
          La cantidad solicitada supera la existencia disponible.
        </span>
      ) : null}
    </div>
  );
}
