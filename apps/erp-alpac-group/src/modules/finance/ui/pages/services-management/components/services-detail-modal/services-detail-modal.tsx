import { useEffect, useMemo, useState } from "react";
import { Badges, Button, ContextMenu, DataTable, InputText, Modal, Pagination, type TableColumn } from "@alpac/design-system";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import { Loader } from "@app/shared/components/loaders/loader";
import type { ServicesCategoryDto, ChargeItemDto } from "@app/modules/finance/ui/pages/services-management/services-management.types";
import { getServiceTypeBadge } from "@app/modules/finance/ui/pages/services-management/utils/service-type-badge";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  service?: ServicesCategoryDto | null;
  isLoading?: boolean;
  chargeItems: ChargeItemDto[];
  chargeItemsTotal: number;
  chargeItemsPage: number;
  chargeItemsPageSize: number;
  isChargeItemsLoading?: boolean;
  chargeItemsSearch: string;
  onChargeItemsSearchChange: (value: string) => void;
  onChargeItemsPageChange: (page: number) => void;
  onAddChargeItem: () => void;
  onDeleteChargeItem: (item: ChargeItemDto) => void;
};

const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";

export const ServicesDetailModal = ({
  isOpen, onClose, service, isLoading, chargeItems, chargeItemsTotal, chargeItemsPage, chargeItemsPageSize,
  isChargeItemsLoading, chargeItemsSearch, onChargeItemsSearchChange, onChargeItemsPageChange, onAddChargeItem, onDeleteChargeItem,
}: Props) => {
  const [page, setPage] = useState(chargeItemsPage);
  const [search, setSearch] = useState(chargeItemsSearch);
  const typeBadge = getServiceTypeBadge(service?.service_type);

  useEffect(() => {
    if (isOpen) {
      setPage(chargeItemsPage);
      setSearch(chargeItemsSearch);
    }
  }, [chargeItemsPage, chargeItemsSearch, isOpen]);

  const columns = useMemo<TableColumn<ChargeItemDto>[]>(() => [
    { key: "charge_item_code", label: "Código", render: (r) => r.charge_item_code ?? "—" },
    { key: "charge_item_name", label: "Rubro", render: (r) => r.charge_item_name ?? "—" },
    { key: "description", label: "Descripción", render: (r) => r.description ?? "—" },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <ContextMenu
          triggerClassName={contextMenuTriggerClassName}
          items={[{ label: "Eliminar", onClick: () => onDeleteChargeItem(row) }]}
        />
      ),
    },
  ], [onDeleteChargeItem]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Detalle del servicio</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-xl font-semibold text-slate-900 dark:text-white">{service?.name ?? "—"}</span>
            <Badges color="info" className={typeBadge.color} label={typeBadge.label} />
          </div>
          <div>
            <Badges
              color="info"
              className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-700"
              label={service?.code ?? "Sin código"}
            />
          </div>
        </div>
      }
      variant="default"
      size="4xl"
      panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {isLoading ? (
        <div className="py-8"><Loader title="Cargando detalle del servicio..." /></div>
      ) : !service ? (
        <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No se encontró información del servicio.</div>
      ) : (
        <>
          <div className="-mx-6 border-b border-slate-200 dark:border-neutral-700" />
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto pt-6 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex flex-col gap-4">
              <form
                onSubmit={(e) => { e.preventDefault(); onChargeItemsSearchChange(search); }}
                className="grid w-full min-w-0 items-end gap-3 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="min-w-0">
                    <InputText
                      label="Búsqueda"
                      labelClassName={labelClassName}
                      placeholder="Buscar por nombre o código..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <FilterActions onClear={() => { setSearch(""); onChargeItemsSearchChange(""); }} />
                </div>
                <div className="flex items-end justify-end">
                  <Button type="button" size="small" label="Registrar rubro" onClick={onAddChargeItem} />
                </div>
              </form>

              <div className="min-w-0 overflow-x-auto">
                <DataTable
                  title="Rubros"
                  data={chargeItems}
                  columns={columns}
                  isLoading={isChargeItemsLoading}
                  loadingTitle="Cargando rubros..."
                  pagination={
                    <Pagination
                      currentPage={page}
                      pageSize={chargeItemsPageSize}
                      totalRecords={chargeItemsTotal}
                      onPageChange={(p) => { setPage(p); onChargeItemsPageChange(p); }}
                      disabled={isChargeItemsLoading}
                    />
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-neutral-700">
              <Button type="button" size="giant" label="Cerrar" onClick={onClose}
                className="w-full sm:w-auto! text-[15px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!" />
            </div>
          </div>
        </>
      )}
    </Modal>
  );
};
