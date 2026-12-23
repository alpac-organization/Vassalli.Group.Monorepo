import { Avatar, Badges, ContextMenu } from "@alpac/design-system";

import { ReasonUse } from "@app/core/enums/reason-use.enum";
import { OutflowStatus } from "@app/core/enums/outflow-status.enum";

import type { TableColumn } from "@alpac/design-system";
import type { SupplyRequestDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/supply-requests/supply-requests.response";

import { getReasonBadgeClassName, getStatusBadgeClassName } from "../../utils/request-status";

const contextMenuButton =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const GetOperationalSupplyRequestColumnsToTable = function (
  onViewDetail?: (item: SupplyRequestDto) => void,
  onGenerateReturn?: (item: SupplyRequestDto) => void,
): TableColumn<SupplyRequestDto>[] {
  return [
    {
      key: "supply_request_code",
      label: "Codigo",
      render(item) {
        return <span>{item.supply_request_code}</span>;
      },
    },
    // {
    //   key: "po_code",
    //   label: "Codigo PO",
    //   render(item) {
    //     return <span>{item.po_code ?? "—"}</span>;
    //   },
    // },
    {
      key: "requested_by_user_name",
      label: "Solicitante",
      render(item) {
        return (
          <Avatar
            label={item.requested_by_user_name || "—"}
            description={item.requested_by_user_email || undefined}
            pictureUrl={item.requested_by_user_picture_url || undefined}
          />
        );
      },
    },
    {
      key: "reason_use",
      label: "Motivo de uso",
      render(item) {
        return (
          <Badges
            color="info"
            className={getReasonBadgeClassName(item.reason_use)}
            label={ReasonUse[item.reason_use]?.label ?? String(item.reason_use)}
          />
        );
      },
    },
    {
      key: "outflow_status",
      label: "Estado",
      render(item) {
        return (
          <Badges
            color="info"
            className={getStatusBadgeClassName(item.outflow_status)}
            label={OutflowStatus[item.outflow_status]?.label ?? String(item.outflow_status)}
          />
        );
      },
    },
    {
      key: "work_area_name",
      label: "Área",
      render(item) {
        return <span>{item.work_area_name ?? "—"}</span>;
      },
    },
    {
      key: "cost_center_name",
      label: "Centro de costo",
      render(item) {
        return <span>{item.cost_center_name ?? "—"}</span>;
      },
    },
    {
      key: "created_at",
      label: "Fecha y hora",
      render(item) {
        if (!item.created_at) return <span>—</span>;
        return (
          <span>
            {new Date(item.created_at).toLocaleString("es-NI", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Acciones",
      render(item) {
        if (!onViewDetail) return null;
        const canReturn =
          item.can_generate_return ?? item.outflow_status === "Approved";

        const items = [
          {
            label: "Ver detalle",
            onClick: () => onViewDetail(item),
          },
          ...(canReturn && onGenerateReturn
            ? [
                {
                  label: "Generar devolución",
                  onClick: () => onGenerateReturn(item),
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