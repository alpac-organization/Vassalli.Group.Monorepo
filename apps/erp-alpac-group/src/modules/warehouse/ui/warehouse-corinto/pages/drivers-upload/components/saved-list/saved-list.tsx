import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import {
  Badges,
  Button,
  DataTable,
  InputText,
  Pagination,
  type TableColumn,
} from "@alpac/design-system";

import { formatDate, formatTime } from "@app/shared/utils/string.utils";
import { formatContractTons } from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import {
  DRIVER_STATUS_BADGE_CLASS,
  DRIVER_STATUS_LABELS,
} from "../../../../utils/driver-authorization.constants";
import { getAuthorizedDriversSummary } from "../../../../utils/driver-access.mapping";
import {
  inputClassName,
  labelClassName,
} from "../../utils/drivers-upload.styles";

import type {
  DriverAuthorizationList,
  DriverAuthorizationRecord,
} from "../../../../types/driver-authorization.types";

interface SavedListProps {
  list: DriverAuthorizationList;
  onDelete: () => void;
}

const PAGE_SIZE = 10;

const toSearchText = (record: DriverAuthorizationRecord): string =>
  [
    record.client_name,
    record.driver_name,
    record.id_number,
    record.phone,
    record.truck_plate,
    record.trailer_plate,
  ]
    .join(" ")
    .toLowerCase();

export const SavedList = function ({ list, onDelete }: SavedListProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const todayIso = new Date().toISOString().slice(0, 10);
  const summary = getAuthorizedDriversSummary(list.records);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return list.records;
    return list.records.filter((record) =>
      toSearchText(record).includes(term),
    );
  }, [list.records, search]);

  const pageRecords = useMemo(
    () => filteredRecords.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredRecords, page],
  );

  const columns: TableColumn<DriverAuthorizationRecord>[] = [
    { key: "client_name", label: "Cliente" },
    {
      key: "driver_name",
      label: "Conductor",
      render: (record) => (
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {record.driver_name}
        </span>
      ),
    },
    { key: "id_number", label: "Cédula" },
    { key: "phone", label: "Teléfono" },
    {
      key: "truck_plate",
      label: "Placa cabezal",
      render: (record) => (
        <span className="font-medium tabular-nums">{record.truck_plate}</span>
      ),
    },
    {
      key: "trailer_plate",
      label: "Remolque",
      render: (record) => (
        <span className="tabular-nums">{record.trailer_plate}</span>
      ),
    },
    { key: "entry_reason", label: "Motivo" },
    {
      key: "pass_expiration",
      label: "Vence licencia / pase",
      render: (record) => (
        <div className="flex flex-col text-xs tabular-nums">
          <span
            className={
              record.license_expiration < todayIso
                ? "font-semibold text-red-600 dark:text-red-400"
                : "text-slate-600 dark:text-slate-300"
            }
          >
            Licencia: {formatDate(record.license_expiration)}
          </span>
          <span
            className={
              record.pass_expiration < todayIso
                ? "font-semibold text-red-600 dark:text-red-400"
                : "text-slate-600 dark:text-slate-300"
            }
          >
            Pase: {formatDate(record.pass_expiration)}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Estado",
      render: (record) => (
        <Badges
          label={DRIVER_STATUS_LABELS[record.status]}
          color="transparent"
          className={DRIVER_STATUS_BADGE_CLASS[record.status]}
        />
      ),
    },
  ];

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#272b34] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Lista guardada
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {list.file_name} · {list.records.length} conductor(es)
            {summary.blocked > 0
              ? ` · ${summary.active} activo(s) · ${summary.blocked} bloqueado(s)`
              : ""}{" "}
            · {formatDate(list.imported_at)} {formatTime(list.imported_at)}
          </p>
          {list.contract_context && (
            <p className="m-0! text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Contrato {list.contract_context.contract_number} ·{" "}
              {list.contract_context.client_name} ·{" "}
              {formatContractTons(list.contract_context.tons_to_receive)} de{" "}
              {list.contract_context.product_label} en{" "}
              {list.contract_context.warehouse_name || "Sin bodega"}
            </p>
          )}
        </div>

        <Button
          type="button"
          size="medium"
          icon={<Trash2 size={15} />}
          label="Eliminar lista"
          className="text-[15px]! rounded-md! text-white! bg-red-700! dark:bg-red-800!"
          onClick={onDelete}
        />
      </div>

      <div className="max-w-md">
        <InputText
          label="Buscar"
          placeholder="Conductor, cédula, placa o cliente"
          className={inputClassName}
          labelClassName={labelClassName}
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
      </div>

      <DataTable<DriverAuthorizationRecord>
        title="Conductores autorizados"
        data={pageRecords}
        columns={columns}
        getRowKey={(record) => record.id}
        pagination={
          <Pagination
            currentPage={page}
            pageSize={PAGE_SIZE}
            totalRecords={filteredRecords.length}
            onPageChange={setPage}
          />
        }
      />
    </div>
  );
};
