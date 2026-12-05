import { Badges, ContextMenu, type TableColumn } from "@alpac/design-system";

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
): TableColumn<InventoryReturnDto>[] {
  return [
    {
      key: "code",
      label: "Código",
      render: (item) => <span className="font-medium">{item.code}</span>,
    },
    {
      key: "output_code",
      label: "Salida origen",
      render: (item) => <span>{item.output_code}</span>,
    },
    {
      key: "reason",
      label: "Motivo",
      render: (item) => <span>{RETURN_REASON_LABEL[item.reason]}</span>,
    },
    {
      key: "work_area_name",
      label: "Área / Centro",
      render: (item) => (
        <span>
          {item.work_area_name} · {item.cost_center_name}
        </span>
      ),
    },
    {
      key: "items_count",
      label: "Ítems",
      render: (item) => (
        <span>
          {item.items_count} ({item.total_returned_quantity})
        </span>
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
      render: (item) => (
        <span>
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
        </span>
      ),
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
          ]}
          openUpOnMobile
        />
      ),
    },
  ];
};
