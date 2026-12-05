import { memo, useMemo } from "react";
import { Avatar, Badges, ContextMenu, DataTable, Pagination, type TableColumn } from "@alpac/design-system";
import type { CustomerDto } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import { getCustomerTypeBadge } from "@app/modules/finance/ui/pages/customer-management/utils/customer-type-badge";

type Props = {
  data: CustomerDto[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
  onView: (row: CustomerDto) => void;
  onManageRates: (row: CustomerDto) => void;
  onDelete: (row: CustomerDto) => void;
};

const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const CustomerTable = memo(function CustomerTable({
  data, totalRecords, currentPage, pageSize, isFetching, onPageChange, onView, onManageRates, onDelete,
}: Props) {
  const columns = useMemo<TableColumn<CustomerDto>[]>(() => [
    {
      key: "legal_name",
      label: "Cliente",
      render: (r) => <Avatar label={r.legal_name ?? "—"} />,
    },
    { key: "cif_code", label: "CIF", render: (r) => r.cif_code ?? "—" },
    { key: "identification_number", label: "Identificación", render: (r) => r.identification_number ?? "—" },
    {
      key: "customer_type",
      label: "Tipo",
      render: (r) => {
        const badge = getCustomerTypeBadge(r.customer_type);
        return <Badges label={badge.label} color={badge.color} />;
      },
    },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <ContextMenu
          triggerClassName={contextMenuTriggerClassName}
          items={[
            { label: "Ver detalle", onClick: () => onView(row) },
            { label: "Gestionar tarifas", onClick: () => onManageRates(row) },
            { label: "Eliminar", onClick: () => onDelete(row) },
          ]}
        />
      ),
    },
  ], [onDelete, onManageRates, onView]);

  return (
    <div className="min-w-0 overflow-x-auto">
      <DataTable
        title="Clientes"
        data={data}
        columns={columns}
        pagination={
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalRecords={totalRecords}
            onPageChange={onPageChange}
            disabled={isFetching}
          />
        }
      />
    </div>
  );
});
