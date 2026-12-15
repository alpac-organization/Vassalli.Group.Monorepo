import {
  Badges,
  Breadcrumb,
  Button,
  DataTable,
  Dropdown,
  InputText,
  Pagination,
  StatsCard,
  type TableColumn,
} from "@alpac/design-system";
import { m } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRightIcon,
  Ban,
  CheckCircle,
  RefreshCw,
  TruckIcon,
  UploadCloud,
} from "lucide-react";

import { formatDate, formatTime } from "@app/shared/utils/string.utils";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAuthorizedDrivers } from "@app/modules/warehouse/ui/warehouse-corinto/hooks/useAuthorizedDrivers";
import {
  countDriversInsidePlant,
  filterDriverRows,
  getAuthorizedDriversSummary,
  getClientOptions,
  isDriverBlocked,
  mapAuthorizedDriverToRow,
  type AuthorizedDriverRow,
} from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-access.mapping";
import {
  DRIVER_STATUS_BADGE_CLASS,
  DRIVER_STATUS_LABELS,
} from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-authorization.constants";
import {
  getStatusBadgeColor,
  getStatusButtonColor,
  STATUS_LABELS,
} from "@app/modules/warehouse/ui/warehouse-corinto/types/driver.types";

import { RegisterArrivedModal } from "./components/register-arrived-modal/register-arrived-modal";

const PAGE_SIZE = 10;

const inputClassName =
  "w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";

const labelClassName = "text-black! dark:text-white!";

const cardClassName =
  "rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#272b34]";

const STATUS_ACTION_LABELS: Record<AuthorizedDriverRow["status"], string> = {
  waiting: "Llegó",
  entry: "Llegó",
  exit: "Salió",
};

const AUTHORIZATION_STATUS_OPTIONS = [
  { value: "", label: "Todos los estados" },
  { value: "activo", label: "Solo activos" },
  { value: "bloqueado", label: "Solo bloqueados" },
];

export const AccessControlPage = () => {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const moduleBasePath = useUserStore((state) => state.moduleBasePath);
  const role = useUserStore((state) => state.role);

  const {
    list,
    isLoading,
    isFetching,
    source,
    refresh,
  } = useAuthorizedDrivers();

  const [page, setPage] = useState(1);
  const [isRegisterArrivedModalOpen, setIsRegisterArrivedModalOpen] =
    useState(false);
  const [driverNameFilter, setDriverNameFilter] = useState("");
  const [identificationFilter, setIdentificationFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [authorizationStatusFilter, setAuthorizationStatusFilter] =
    useState("");

  const canUploadList =
    role === RoleEnum.MANAGER || role === RoleEnum.SUPERVISOR;

  const rows = useMemo(
    () =>
      (list?.records ?? []).map((record, index) =>
        mapAuthorizedDriverToRow(record, index),
      ),
    [list],
  );

  const summary = useMemo(
    () => getAuthorizedDriversSummary(list?.records ?? []),
    [list],
  );

  const clientOptions = useMemo(() => getClientOptions(rows), [rows]);

  const filteredRows = useMemo(
    () =>
      filterDriverRows(rows, {
        driverName: driverNameFilter,
        identification: identificationFilter,
        clientName: clientFilter,
        authorizationStatus:
          authorizationStatusFilter === "activo" ||
          authorizationStatusFilter === "bloqueado"
            ? authorizationStatusFilter
            : undefined,
      }),
    [
      rows,
      driverNameFilter,
      identificationFilter,
      clientFilter,
      authorizationStatusFilter,
    ],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pageRows = useMemo(
    () =>
      filteredRows.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [filteredRows, currentPage],
  );

  const driversInsidePlant = useMemo(
    () => countDriversInsidePlant(rows),
    [rows],
  );

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const handleDriverNameFilterChange = useCallback((value: string) => {
    setDriverNameFilter(value);
    setPage(1);
  }, []);

  const handleIdentificationFilterChange = useCallback((value: string) => {
    setIdentificationFilter(value);
    setPage(1);
  }, []);

  const handleClientFilterChange = useCallback((value: string) => {
    setClientFilter(value);
    setPage(1);
  }, []);

  const handleAuthorizationStatusFilterChange = useCallback(
    (value: string) => {
      setAuthorizationStatusFilter(value);
      setPage(1);
    },
    [],
  );

  const handleArrivedOfFreight = useCallback(() => {
    setIsRegisterArrivedModalOpen(true);
  }, []);

  const handleClearFilters = useCallback(() => {
    setDriverNameFilter("");
    setIdentificationFilter("");
    setClientFilter("");
    setAuthorizationStatusFilter("");
    setPage(1);
  }, []);

  const columns = useMemo<TableColumn<AuthorizedDriverRow>[]>(
    () => [
      { key: "identification_number", label: "Cédula" },
      {
        key: "driverName",
        label: "Conductor",
        render: (row) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {row.driverName}
          </span>
        ),
      },
      {
        key: "licensePlate",
        label: "Placa",
        render: (row) => (
          <span className="font-medium tabular-nums">{row.licensePlate}</span>
        ),
      },
      { key: "clientName", label: "Cliente" },
      { key: "product", label: "Motivo" },
      {
        key: "passExpiration",
        label: "Vence pase",
        render: (row) => {
          const isExpired =
            Boolean(row.passExpiration) &&
            row.passExpiration < new Date().toISOString().slice(0, 10);

          return (
            <span
              className={`tabular-nums ${
                isExpired
                  ? "font-semibold text-red-600 dark:text-red-400"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {formatDate(row.passExpiration) || "—"}
            </span>
          );
        },
      },
      {
        key: "arrived_time",
        label: "Hora de llegada",
        render: (row) => formatTime(row.arrived_time) || "—",
      },
      {
        key: "exit_time",
        label: "Hora de salida",
        render: (row) => formatTime(row.exit_time) || "—",
      },
      {
        key: "entry_number",
        label: "Entradas",
        render: (row) => row.entry_number,
      },
      {
        key: "exit_number",
        label: "Salidas",
        render: (row) => row.exit_number,
      },
      {
        key: "status",
        label: "Estado",
        render: (row) =>
          isDriverBlocked(row) ? (
            <Badges
              label={DRIVER_STATUS_LABELS.bloqueado}
              color="transparent"
              className={DRIVER_STATUS_BADGE_CLASS.bloqueado}
            />
          ) : (
            <Badges
              label={STATUS_LABELS[row.status]}
              color="transparent"
              className={getStatusBadgeColor(row.status)}
            />
          ),
      },
      {
        key: "action",
        label: "Acciones",
        render: (row) => {
          if (isDriverBlocked(row)) {
            return (
              <Button
                label="Sin acceso"
                size="small"
                icon={<Ban size={16} />}
                disabled
                className="text-[13px]! rounded-md! text-white! bg-slate-400! dark:bg-slate-600!"
              />
            );
          }

          const icon =
            row.status === "exit" ? (
              <ArrowUpRightIcon size={18} />
            ) : (
              <CheckCircle size={18} />
            );

          return (
            <Button
              label={STATUS_ACTION_LABELS[row.status]}
              size="small"
              icon={icon}
              onClick={() => handleArrivedOfFreight()}
              className={getStatusButtonColor(row.status)}
            />
          );
        },
      },
    ],
    [handleArrivedOfFreight],
  );

  const showTable = isLoading || summary.total > 0;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4"
    >
      <div className="flex justify-start">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Control de Acceso",
              url: `${baseUrl}/${moduleBasePath}/access`,
              onClick: (url) => navigate(url),
            },
          ]}
        />
      </div>

      <div className="flex w-full flex-col gap-5 xl:flex-row xl:items-end">
        <div className="flex w-full flex-col gap-3 xl:w-[320px] xl:shrink-0">
          <StatsCard
            title="Conductores autorizados"
            value={String(summary.active)}
            icon={<UploadCloud size={30} />}
            borderColor="border-green-800! dark:border-green-600!"
          />
          {summary.blocked > 0 && (
            <StatsCard
              title="Conductores bloqueados"
              value={String(summary.blocked)}
              icon={<Ban size={30} />}
              borderColor="border-red-800! dark:border-red-600!"
            />
          )}
          <StatsCard
            title="Camiones dentro del plantel"
            value={String(driversInsidePlant)}
            icon={<TruckIcon size={30} />}
            borderColor="border-green-800! dark:border-green-600!"
          />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
          }}
          className="w-full min-w-0"
        >
          <h3 className="p-0! m-0! mb-3">Filtros</h3>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <div className="flex min-w-0 flex-col">
              <InputText
                label="Nombre conductor"
                className={inputClassName}
                labelClassName={labelClassName}
                type="text"
                placeholder="Ingrese el nombre del conductor"
                errorVariant="tooltip"
                value={driverNameFilter}
                onChange={(event) =>
                  handleDriverNameFilterChange(event.target.value)
                }
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <InputText
                label="Identificación"
                className={inputClassName}
                labelClassName={labelClassName}
                type="text"
                placeholder="Ingrese la identificación"
                errorVariant="tooltip"
                value={identificationFilter}
                onChange={(event) =>
                  handleIdentificationFilterChange(event.target.value)
                }
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <Dropdown
                value={clientFilter}
                onChange={(value) =>
                  handleClientFilterChange(String(value ?? ""))
                }
                label="Cliente"
                appearance="dark"
                placeholder="Todos los clientes"
                labelClassName="text-black! dark:text-white!"
                valueClassName="text-black! dark:text-white!"
                className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                options={clientOptions}
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <Dropdown
                value={authorizationStatusFilter}
                onChange={(value) =>
                  handleAuthorizationStatusFilterChange(String(value ?? ""))
                }
                label="Estado"
                appearance="dark"
                placeholder="Todos los estados"
                labelClassName="text-black! dark:text-white!"
                valueClassName="text-black! dark:text-white!"
                className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                options={AUTHORIZATION_STATUS_OPTIONS}
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <Button
                type="button"
                size="giant"
                className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
                label="Limpiar filtros"
                onClick={handleClearFilters}
              />
            </div>
          </div>
        </form>
      </div>

      {list && (
        <div
          className={`${cardClassName} flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between`}
        >
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Lista cargada: {list.file_name || "Excel de conductores"}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {summary.total} conductor(es) · {summary.active} activo(s)
              {summary.blocked > 0
                ? ` · ${summary.blocked} bloqueado(s)`
                : ""}{" "}
              · {formatDate(list.imported_at)} {formatTime(list.imported_at)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {source === "local" && (
              <span className="text-xs text-amber-700 dark:text-amber-300">
                Modo local (mismo navegador)
              </span>
            )}

            <Button
              type="button"
              size="small"
              icon={<RefreshCw size={14} />}
              label={isFetching ? "Actualizando..." : "Actualizar"}
              className="text-[13px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
              onClick={() => void refresh()}
              disabled={isFetching}
            />
          </div>
        </div>
      )}

      {showTable ? (
        <div className="flex flex-col">
          <DataTable<AuthorizedDriverRow>
            title="Lista de conductores"
            data={pageRows}
            columns={columns}
            isLoading={isLoading}
            getRowKey={(row) => row.id}
            pagination={
              <Pagination
                currentPage={currentPage}
                pageSize={PAGE_SIZE}
                totalRecords={filteredRows.length}
                onPageChange={handlePageChange}
                disabled={isLoading || filteredRows.length <= PAGE_SIZE}
              />
            }
          />

          {!isLoading && filteredRows.length === 0 && (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Ningún conductor coincide con los filtros aplicados.
            </p>
          )}
        </div>
      ) : (
        <div
          className={`${cardClassName} flex flex-col items-start gap-3 text-sm text-slate-500 dark:text-slate-400`}
        >
          <p>
            {list
              ? "La lista cargada no contiene conductores. Vuelve a subir el Excel con la lista actualizada."
              : "No hay conductores autorizados. El jefe de bodega debe subir el Excel con la lista de conductores."}
          </p>

          {canUploadList && (
            <Button
              type="button"
              size="medium"
              icon={<UploadCloud size={15} />}
              label={list ? "Subir otra lista" : "Subir lista de conductores"}
              className="text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              onClick={() =>
                navigate(`${baseUrl}/${moduleBasePath}/drivers-upload`)
              }
            />
          )}
        </div>
      )}

      <RegisterArrivedModal
        isOpen={isRegisterArrivedModalOpen}
        onClose={() => {
          setIsRegisterArrivedModalOpen(false);
        }}
      />
    </m.div>
  );
};
