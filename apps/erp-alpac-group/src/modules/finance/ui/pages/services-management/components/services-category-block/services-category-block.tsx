import { memo, useMemo } from "react";
import { ContextMenu, DataTable, type TableColumn } from "@alpac/design-system";
import { InboxIcon } from "lucide-react";
import type { ServicesCategoryDto } from "@app/modules/finance/ui/pages/services-management/services-management.types";

type Props = {
  title: string;
  data: ServicesCategoryDto[];
  isFetching?: boolean;
  onView: (row: ServicesCategoryDto) => void;
  onDelete: (row: ServicesCategoryDto) => void;
};

const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const ServicesCategoryBlock = memo(function ServicesCategoryBlock({
  title, data, isFetching, onView, onDelete,
}: Props) {
  const columns = useMemo<TableColumn<ServicesCategoryDto>[]>(() => [
    { key: "code", label: "Código", render: (r) => r.code ?? "—" },
    { key: "name", label: "Nombre", render: (r) => r.name ?? "—" },
    { key: "description", label: "Descripción", render: (r) => r.description ?? "—" },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <ContextMenu
          triggerClassName={contextMenuTriggerClassName}
          items={[
            { label: "Ver detalle", onClick: () => onView(row) },
            { label: "Eliminar", onClick: () => onDelete(row) },
          ]}
        />
      ),
    },
  ], [onDelete, onView]);

  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]">
      <div className="mb-3 flex items-center gap-2">
        <h3 className="m-0! text-[15px]! font-semibold! text-slate-800 dark:text-white">{title}</h3>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
          {data.length}
        </span>
      </div>

      {data.length === 0 && !isFetching ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400">
          <InboxIcon size={24} className="text-slate-400 dark:text-slate-500" />
          No hay servicios en esta categoría.
        </div>
      ) : (
        <div className="min-w-0 overflow-x-auto">
          <DataTable
            title={title}
            data={data}
            columns={columns}
            isLoading={isFetching}
            loadingTitle={`Cargando ${title}...`}
          />
        </div>
      )}
    </section>
  );
});
