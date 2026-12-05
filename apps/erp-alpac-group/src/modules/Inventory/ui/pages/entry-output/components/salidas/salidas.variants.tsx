import { Badges, ContextMenu, type TableColumn } from "@alpac/design-system";

import { InventoryOutputsStatus } from "@app/core/enums/inventory-output-status.enum";
import type { InventoryOutputDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-outputs.response";

const STATUS_BADGE_CLASS_NAME: Record<InventoryOutputsStatus, string> = {
  OutputPending:
    "bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
  Dispatched:
    "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
  InProgress:
    "bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
  Rejected:
    "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
};

const STATUS_LABEL: Record<InventoryOutputsStatus, string> = {
  OutputPending: "Pendiente",
  Dispatched: "Despachado",
  InProgress: "En progreso",
  Rejected: "Rechazado",
};

const REQUEST_TYPE_BADGE_CLASS_NAME: Record<string, string> = {
  Supply:
    "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  Fuel:
    "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
};

const REQUEST_TYPE_LABEL: Record<string, string> = {
  Supply: "Insumos",
  Fuel: "Combustibles",
};

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const COST_CENTER_BADGE_CLASSES = [
  "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
  "bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800",
  "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800",
  "bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800",
  "bg-teal-100 text-teal-800 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800",
  "bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
];

const getCostCenterBadgeClassName = (value: string): string => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return COST_CENTER_BADGE_CLASSES[
    Math.abs(hash) % COST_CENTER_BADGE_CLASSES.length
  ];
};

export const GetInventoryOutputsColumnsToTable = function (
  onViewDetail?: (item: InventoryOutputDto) => void,
  onGeneratePdf?: (item: InventoryOutputDto) => void,
): TableColumn<InventoryOutputDto>[] {
  return [
    {
      key: "output_code",
      label: "Código de salida",
      render: (item) => <span>{item.output_code}</span>,
    },
    {
      key: "status",
      label: "Estado",
      render: (item) => (
        <Badges
          color="info"
          className={STATUS_BADGE_CLASS_NAME[item.status]}
          label={STATUS_LABEL[item.status]}
        />
      ),
    },
    {
      key: "request_code",
      label: "Código de solicitud",
      render: (item) => <span>{item.request_code ?? "—"}</span>,
    },
    {
      key: "request_type",
      label: "Tipo",
      render: (item) => {
        const type = item.request_type ?? "";
        if (!type) return <span>—</span>;
        return (
          <Badges
            color="info"
            className={REQUEST_TYPE_BADGE_CLASS_NAME[type] ?? "bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"}
            label={REQUEST_TYPE_LABEL[type] ?? type}
          />
        );
      },
    },
    {
      key: "reason",
      label: "Motivo de salida",
      render: (item) => <span>{item.reasons_inventory_removal_description ?? "—"}</span>,
    },
    {
      key: "work_area",
      label: "Área",
      render: (item) => <span>{item.work_area_name ?? "—"}</span>,
    },
    {
      key: "cost_center",
      label: "Centro de costo",
      render: (item) => {
        const costCenter = item.cost_center_name?.trim();
        if (!costCenter) return <span>—</span>;

        return (
          <Badges
            color="info"
            className={getCostCenterBadgeClassName(costCenter)}
            label={costCenter}
          />
        );
      },
    },
    {
      key: "request_date",
      label: "Fecha de solicitud",
      render: (item) => (
        <span>
          {item.request_date ? new Date(item.request_date).toLocaleDateString() : "—"}
        </span>
      ),
    },
    {
      key: "dispatched_at",
      label: "Fecha de salida",
      render: (item) => (
        <span>
          {item.dispatched_at ? new Date(item.dispatched_at).toLocaleDateString() : "—"}
        </span>
      ),
    },
    {
      key: "usage_summary",
      label: "Despachado / Devuelto / Usado",
      render: (item) => {
        if (item.status !== "Dispatched") return <span>—</span>;
        const dispatched = item.total_dispatched_quantity ?? 0;
        const returned = item.total_returned_quantity ?? 0;
        const used = item.total_used_quantity ?? Math.max(0, dispatched - returned);
        return (
          <div className="flex flex-col text-xs leading-tight">
            <span className="text-slate-700 dark:text-slate-200">
              Salida: <strong>{dispatched}</strong> · Usado:{" "}
              <strong className="text-emerald-700 dark:text-emerald-300">{used}</strong>
            </span>
            {returned > 0 ? (
              <span className="text-amber-700 dark:text-amber-300">
                Devuelto: <strong>{returned}</strong>
                {item.last_returned_at
                  ? ` (${new Date(item.last_returned_at).toLocaleDateString()})`
                  : ""}
              </span>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">Sin devoluciones</span>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Acciones",
      render: (item) => {
        if (!onViewDetail) return null;
        const canGeneratePdf =
          item.status === "Dispatched" || item.status === "Rejected";

        const items = [
          {
            label: "Ver detalle",
            onClick: () => onViewDetail(item),
          },
          ...(canGeneratePdf && onGeneratePdf
            ? [
                {
                  label: "Generar PDF",
                  onClick: () => onGeneratePdf(item),
                },
              ]
            : []),
        ];

        return (
          <ContextMenu
            triggerClassName={contextMenuButton}
            items={items}
            openUpOnMobile
          />
        );
      },
    },
  ];
};
