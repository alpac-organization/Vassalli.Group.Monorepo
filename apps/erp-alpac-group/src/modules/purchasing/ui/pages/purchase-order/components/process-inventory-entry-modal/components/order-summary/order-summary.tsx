import {
  BuildingIcon,
  CalendarIcon,
  FileTextIcon,
  TruckIcon,
  UserIcon,
} from "lucide-react";
import { SectionHeader } from "@alpac/design-system";

import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

import type { OrderSummaryProps } from "./order-summary.types";

const ICON_CLASS = "text-slate-500 dark:text-slate-300";

export const OrderSummary = function ({ summary }: OrderSummaryProps) {
  const senderName = summary.sentBy?.fullname?.trim() || "";
  const senderAvatar = summary.sentBy?.picture_url?.trim() || undefined;
  const comments = summary.comments?.trim() || "";

  return (
    <div className="flex flex-col gap-3">
      <SectionHeader
        title="Resumen de la orden"
        subtitle="Datos del proveedor, área, remitente y comentarios de la orden de compra."
      />

      <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-600">
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField
            label="Proveedor"
            value={summary.supplierName || "—"}
            icon={<TruckIcon size={18} className={ICON_CLASS} aria-hidden />}
          />

          <DetailField
            label="Área del remitente"
            value={summary.senderWorkArea ?? "—"}
            icon={<BuildingIcon size={18} className={ICON_CLASS} aria-hidden />}
          />

          <DetailField
            label="Enviado a revisión"
            value={formatDateToSpanishWords(summary.sentToReviewAt ?? "") || "—"}
            icon={<CalendarIcon size={18} className={ICON_CLASS} aria-hidden />}
          />

          <DetailField
            label="Enviado por"
            value={senderName || "—"}
            avatar={
              senderName
                ? {
                    label: senderName,
                    pictureUrl: senderAvatar,
                  }
                : undefined
            }
            icon={
              senderName ? undefined : (
                <UserIcon size={18} className={ICON_CLASS} aria-hidden />
              )
            }
          />

          {comments && (
            <DetailField
              label="Comentarios"
              value={<span className="whitespace-pre-line">{comments}</span>}
              icon={<FileTextIcon size={18} className={ICON_CLASS} aria-hidden />}
              containerClass="col-span-full min-w-0 border-t border-slate-200/80 pt-3 dark:border-neutral-700"
            />
          )}
        </div>
      </div>
    </div>
  );
};
