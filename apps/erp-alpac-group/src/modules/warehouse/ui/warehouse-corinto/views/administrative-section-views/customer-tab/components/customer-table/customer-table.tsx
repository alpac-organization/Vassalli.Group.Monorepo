import { useMemo } from "react";
import { ContextMenu, DataTable, Pagination, type TableColumn } from "@alpac/design-system";
import type { CustomerDto, GetCustomersResponse } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";

type Props = {
  data?: GetCustomersResponse;
  onPageChange?: (page: number) => void;
  onSelect?: (customer: CustomerDto) => void;
};

export const CustomerTable = ({ data, onPageChange, onSelect }: Props) => {
  const rows = data?.data ?? [];
  const columns = useMemo<TableColumn<CustomerDto>[]>(() => [
    { key: "legal_name", label: "Nombre", render: r => r.legal_name ?? "—" },
    { key: "cif_code", label: "CIF", render: r => r.cif_code ?? "—" },
    { key: "identification_number", label: "Identificación", render: r => r.identification_number ?? "—" },
    { key: "customer_type", label: "Tipo", render: r => r.customer_type ?? "—" },
    { key: "actions", label: "Acciones", render: row => <ContextMenu items={[{ label: "Editar / Ver", onClick: () => onSelect?.(row) }]} /> },
  ], [onSelect]);

  return (
    <DataTable
      title="Lista de clientes"
      data={rows}
      columns={columns}
      pagination={
        <Pagination
          currentPage={data?.page_number ?? 1}
          pageSize={data?.page_size ?? 10}
          totalRecords={data?.total ?? 0}
          onPageChange={(p) => onPageChange?.(p)}
        />
      }
    />
  );
};
