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

const EMPTY = "—";
const orEmpty = (value?: string | null) => value?.trim() || EMPTY;

const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const ServicesCategoryBlock = memo(function ServicesCategoryBlock({
  title,
  data,
  isFetching = false,
  onView,
  onDelete,
}: Props) {
  const columns = useMemo<TableColumn<ServicesCategoryDto>[]>(
    () => [
      { key: "code", label: "Código", render: (r) => orEmpty(r.code) },
      { key: "name", label: "Nombre", render: (r) => orEmpty(r.name) },
      { key: "description", label: "Descripción", render: (r) => orEmpty(r.description) },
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
    ],
    [onDelete, onView],
  );

  const isEmpty = data.length === 0 && !isFetching;

  return (
    <section
      aria-labelledby={`services-${title}`}
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272b34]"
    >
      <header className="flex items-center gap-2">
        <h3
          id={`services-${title}`}
          className="m-0! text-[15px]! font-semibold! text-slate-800 dark:text-white"
        >
          {title}
        </h3>
        {!isFetching && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-neutral-800 dark:text-slate-300">
            {data.length}
          </span>
        )}
      </header>

      {isEmpty ? (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400"
        >
          <InboxIcon size={24} aria-hidden className="text-slate-400 dark:text-slate-500" />
          No hay servicios en esta categoría.
        </div>
      ) : (
        <div className="min-w-0 overflow-x-auto">
          <DataTable
            // sin `title`: ya lo muestra el header de la sección (si la prop es opcional)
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