import { Badges, ContextMenu, type TableColumn } from "@alpac/design-system";
import { formatDateTime } from "../entradas/components/entradas-detail-modal/entradas-detail-modal.utils";

import {
  RETURN_REASON_LABEL,
  RETURN_STATUS_BADGE_CLASS,
  RETURN_STATUS_LABEL,
} from "./returns.constants";

import type { InventoryReturnDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-returns.response";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const GetInventoryReturnsColumnsToTable = function (
  onViewDetail: (item: InventoryReturnDto) => void,
  onGeneratePdf?: (item: InventoryReturnDto) => void,
): TableColumn<InventoryReturnDto>[] {
  return [
    {
      key: "code",
      label: "Código",
      render: (item) => (
        <Badges
          color="info"
          className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono!"
          label={item.code}
        />
      ),
    },
    {
      key: "output_code",
      label: "Salida origen",
      render: (item) => (
        <Badges
          color="info"
          className="bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 font-mono!"
          label={item.output_code}
        />
      ),
    },
    {
      key: "reason",
      label: "Motivo",
      render: (item) => <span>{RETURN_REASON_LABEL[item.reason]}</span>,
    },
    {
      key: "work_area_name",
      label: "Área / Centro de costo",
      render: (item) => (
        <div className="flex flex-col leading-tight">
          <span className="font-medium text-slate-800 dark:text-slate-100">
            {item.work_area_name}
          </span>
          {item.cost_center_name ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.cost_center_name}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      key: "status",
      label: "Estado",
      render: (item) => (
        <Badges
          color="info"
          className={RETURN_STATUS_BADGE_CLASS[item.status]}
          label={RETURN_STATUS_LABEL[item.status]}
        />
      ),
    },
    {
      key: "created_at",
      label: "Fecha",
      render: (item) => <span>{formatDateTime(item.created_at)}</span>,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (item) => (
        <ContextMenu
          triggerClassName={contextMenuButton}
          items={[
            {
              label: "Ver detalle",
              onClick: () => onViewDetail(item),
            },
            ...(onGeneratePdf
              ? [
                  {
                    label: "Generar documento de devolución",
                    onClick: () => onGeneratePdf(item),
                  },
                ]
              : []),
          ]}
          openUpOnMobile
        />
      ),
    },
  ];
};
