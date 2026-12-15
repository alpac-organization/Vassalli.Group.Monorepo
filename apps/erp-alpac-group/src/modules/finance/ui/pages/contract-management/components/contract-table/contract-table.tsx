import { memo, useMemo } from "react";
import {
  Badges,
  ContextMenu,
  DataTable,
  Pagination,
  type TableColumn,
} from "@alpac/design-system";
import { FileText, Paperclip } from "lucide-react";

import { formatDate } from "@app/shared/utils/string.utils";
import { CONTRACT_PAYMENT_FREQUENCY_LABELS } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import {
  CONTRACT_STATUS_BADGE_CLASS,
  CONTRACT_STATUS_LABELS,
} from "@app/modules/finance/domain/enums/contract-status.enum";
import {
  CONTRACT_AUTHORIZATION_BADGE_CLASS,
  CONTRACT_AUTHORIZATION_LABELS,
} from "@app/modules/finance/domain/enums/contract-authorization-status.enum";
import { resolveContractStatus } from "@app/modules/finance/domain/utils/contract-status.util";
import { formatContractAmount } from "@app/modules/finance/ui/pages/contract-management/utils/contract-pdf.utils";
import {
  formatContractProduct,
  formatContractTons,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";

interface ContractTableProps {
  data: ContractDto[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
  onView: (row: ContractDto) => void;
  onEdit: (row: ContractDto) => void;
  onRenew: (row: ContractDto) => void;
  onSendToAuthorize: (row: ContractDto) => void;
  onTerminate: (row: ContractDto) => void;
  onDelete: (row: ContractDto) => void;
}

const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

export const ContractTable = memo(function ContractTable({
  data,
  totalRecords,
  currentPage,
  pageSize,
  isFetching = false,
  onPageChange,
  onView,
  onEdit,
  onRenew,
  onSendToAuthorize,
  onTerminate,
  onDelete,
}: ContractTableProps) {
  const columns = useMemo<TableColumn<ContractDto>[]>(
    () => [
      {
        key: "contract_number",
        label: "N° contrato",
        render: (row) => (
          <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-100">
            {row.contract_number}
          </span>
        ),
      },
      { key: "customer_name", label: "Cliente" },
      {
        key: "warehouse_name",
        label: "Bodega",
        render: (row) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <span>{row.warehouse_name?.trim() || "—"}</span>
            {row.is_sublease && (
              <Badges
                label="Subarriendo"
                color="transparent"
                className="bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
              />
            )}
          </div>
        ),
      },
      {
        key: "product_to_store",
        label: "Producto a almacenar",
        render: (row) =>
          formatContractProduct(row.product_to_store, row.product_presentation),
      },
      {
        key: "tons_to_receive",
        label: "Toneladas",
        render: (row) => (
          <span className="whitespace-nowrap tabular-nums">
            {formatContractTons(row.tons_to_receive)}
          </span>
        ),
      },
      {
        key: "end_date",
        label: "Vigencia",
        render: (row) => (
          <span className="whitespace-nowrap text-sm tabular-nums">
            {formatDate(row.start_date)} - {formatDate(row.end_date)}
          </span>
        ),
      },
      {
        key: "status",
        label: "Estado",
        render: (row) => {
          const status = resolveContractStatus(row);

          return (
            <Badges
              label={CONTRACT_STATUS_LABELS[status]}
              color="transparent"
              className={CONTRACT_STATUS_BADGE_CLASS[status]}
            />
          );
        },
      },
      {
        key: "authorization_status",
        label: "Autorización",
        render: (row) => {
          const authStatus = row.authorization_status ?? "draft";

          return (
            <Badges
              label={CONTRACT_AUTHORIZATION_LABELS[authStatus]}
              color="transparent"
              className={CONTRACT_AUTHORIZATION_BADGE_CLASS[authStatus]}
            />
          );
        },
      },
      {
        key: "amount",
        label: "Monto",
        render: (row) => (
          <span className="whitespace-nowrap tabular-nums">
            {formatContractAmount(row.amount, row.currency)}
          </span>
        ),
      },
      {
        key: "payment_frequency",
        label: "Frecuencia",
        render: (row) => CONTRACT_PAYMENT_FREQUENCY_LABELS[row.payment_frequency],
      },
      {
        key: "document",
        label: "Documento",
        render: (row) =>
          row.document ? (
            <span
              className="inline-flex items-center gap-1 text-sm text-emerald-700 dark:text-emerald-300"
              title={row.document.file_name}
            >
              <FileText size={16} /> PDF
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-sm text-slate-400">
              <Paperclip size={16} /> —
            </span>
          ),
      },
      {
        key: "actions",
        label: "Acciones",
        render: (row) => {
          const authStatus = row.authorization_status ?? "draft";
          const canSendToAuthorize =
            !row.is_terminated &&
            (authStatus === "draft" || authStatus === "rejected");

          return (
            <ContextMenu
              triggerClassName={contextMenuTriggerClassName}
              items={[
                { label: "Ver contrato", onClick: () => onView(row) },
                ...(canSendToAuthorize
                  ? [
                      {
                        label: "Enviar a Autorizar",
                        onClick: () => onSendToAuthorize(row),
                      },
                    ]
                  : []),
                { label: "Editar", onClick: () => onEdit(row) },
                { label: "Renovar", onClick: () => onRenew(row) },
                {
                  label: row.is_terminated
                    ? "Reactivar contrato"
                    : "Finalizar contrato",
                  onClick: () => onTerminate(row),
                },
                { label: "Eliminar", onClick: () => onDelete(row) },
              ]}
            />
          );
        },
      },
    ],
    [onDelete, onEdit, onRenew, onSendToAuthorize, onTerminate, onView],
  );

  return (
    <div className="min-w-0 overflow-x-auto">
      <DataTable
        title="Contratos"
        data={data}
        columns={columns}
        isLoading={isFetching}
        getRowKey={(row) => row.contract_id}
        pagination={
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalRecords={totalRecords}
            onPageChange={onPageChange}
            disabled={totalRecords <= pageSize}
          />
        }
      />
    </div>
  );
});
