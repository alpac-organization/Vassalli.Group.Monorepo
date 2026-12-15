import { useCallback, useMemo, useState } from "react";
import { m } from "framer-motion";
import {
  AnimatedAlertWrapper,
  Badges,
  Breadcrumb,
  ContextMenu,
  DataTable,
  Dropdown,
  InputText,
  Pagination,
  StatsCard,
  type TableColumn,
} from "@alpac/design-system";
import {
  CheckCircle2,
  Clock,
  FileText,
  Paperclip,
  XCircle,
} from "lucide-react";

import { ModuleEnum } from "@app/core/enums/module.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useModulePageHeader } from "@app/shared/hooks/useModulePageHeader";
import { formatDate } from "@app/shared/utils/string.utils";
import { Loader } from "@app/shared/components/loaders/loader";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { ModulePageHeader } from "@app/shared/components/module-page-header/module-page-header";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import { useContracts } from "@app/modules/finance/ui/hooks/useContracts";
import {
  CONTRACT_AUTHORIZATION_BADGE_CLASS,
  CONTRACT_AUTHORIZATION_LABELS,
  MANAGEMENT_CONTRACT_STATUS_OPTIONS,
} from "@app/modules/finance/domain/enums/contract-authorization-status.enum";
import { ContractDetailModal } from "@app/modules/finance/ui/pages/contract-management/components/contract-detail-modal/contract-detail-modal";
import { formatContractAmount } from "@app/modules/finance/ui/pages/contract-management/utils/contract-pdf.utils";
import {
  extractContractErrorMessage,
  formatContractProduct,
  formatContractTons,
  getContractAuthorizationSummary,
  getSubmittedContracts,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";

const PAGE_SIZE = 10;

const inputClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!";
const labelClassName = "text-black! dark:text-white!";
const contextMenuTriggerClassName =
  "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";
const CONFIRM_CANCEL_CLASS =
  "bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!";

type ReviewDecision = "authorize" | "reject";

interface AuthorizationFilters {
  search: string;
  authorization_status: string;
}

const initialFilters: AuthorizationFilters = {
  search: "",
  authorization_status: "",
};

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const ContractAuthorization = () => {
  const { companyId } = useUserStore();
  const {
    alertState,
    handleRequestSuccess,
    handleRequestError,
    AlertComponent,
  } = useAlertState();
  const { activeLogo, breadcrumbItems } = useModulePageHeader((baseUrl) => [
    { label: "Dashboard", url: `${baseUrl}/` },
    {
      label: "Autorización de Contratos",
      url: `${baseUrl}/management/contract-authorization`,
    },
  ]);

  const { GetContracts, GetContractFile, PatchContract } = useContracts();

  const [pageNumber, setPageNumber] = useState(1);
  const [draftFilters, setDraftFilters] =
    useState<AuthorizationFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<AuthorizationFilters>(initialFilters);
  const [selected, setSelected] = useState<ContractDto | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [decision, setDecision] = useState<ReviewDecision | null>(null);

  const contractsPayload = useMemo(
    () => ({
      company_id: companyId,
      module_code: ModuleEnum.FINANCE,
    }),
    [companyId],
  );

  const contractsQuery = GetContracts(contractsPayload);

  const contractFileQuery = GetContractFile(
    {
      company_id: companyId,
      module_code: ModuleEnum.FINANCE,
      contract_id: selected?.contract_id ?? "",
    },
    {
      enabled: detailOpen && !!selected?.contract_id && !!selected?.document,
    },
  );

  const submittedContracts = useMemo(
    () => getSubmittedContracts(contractsQuery.data?.data ?? []),
    [contractsQuery.data?.data],
  );

  const summary = useMemo(
    () => getContractAuthorizationSummary(submittedContracts),
    [submittedContracts],
  );

  const filteredContracts = useMemo(() => {
    const search = normalizeText(appliedFilters.search);
    const statusFilter = appliedFilters.authorization_status.trim();

    return submittedContracts.filter((contract) => {
      const authStatus = contract.authorization_status ?? "draft";

      if (statusFilter && authStatus !== statusFilter) return false;

      if (search) {
        const matches = [
          contract.contract_number,
          contract.customer_name,
          contract.warehouse_name ?? "",
          contract.product_to_store ?? "",
          contract.product_presentation ?? "",
        ].some((field) => normalizeText(field).includes(search));

        if (!matches) return false;
      }

      return true;
    });
  }, [appliedFilters, submittedContracts]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredContracts.length / PAGE_SIZE),
  );
  const currentPage = Math.min(pageNumber, totalPages);

  const pageContracts = useMemo(
    () =>
      filteredContracts.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [currentPage, filteredContracts],
  );

  const openView = useCallback((row: ContractDto) => {
    setSelected(row);
    setDetailOpen(true);
  }, []);

  const openAuthorize = useCallback((row: ContractDto) => {
    setSelected(row);
    setDecision("authorize");
  }, []);

  const openReject = useCallback((row: ContractDto) => {
    setSelected(row);
    setDecision("reject");
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setSelected(null);
  }, []);

  const closeDecision = useCallback(() => {
    setDecision(null);
    setSelected(null);
  }, []);

  const handleConfirmDecision = useCallback(
    async (_type?: unknown, observation?: string) => {
      if (!selected?.contract_id || !decision) return;

      const isAuthorize = decision === "authorize";

      try {
        await PatchContract.mutateAsync({
          company_id: companyId,
          module_code: ModuleEnum.FINANCE,
          contract_id: selected.contract_id,
          authorization_status: isAuthorize ? "authorized" : "rejected",
          authorization_reviewed_at: new Date().toISOString(),
          authorization_notes: observation?.trim() || null,
        });

        handleRequestSuccess(
          isAuthorize
            ? `Contrato ${selected.contract_number} autorizado correctamente.`
            : `Contrato ${selected.contract_number} rechazado.`,
        );
        closeDecision();
      } catch (error) {
        handleRequestError(
          extractContractErrorMessage(
            error,
            isAuthorize
              ? "No se pudo autorizar el contrato."
              : "No se pudo rechazar el contrato.",
          ),
        );
      }
    },
    [
      PatchContract,
      closeDecision,
      companyId,
      decision,
      handleRequestError,
      handleRequestSuccess,
      selected,
    ],
  );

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
        key: "amount",
        label: "Monto",
        render: (row) => (
          <span className="whitespace-nowrap tabular-nums">
            {formatContractAmount(row.amount, row.currency)}
          </span>
        ),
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
          const isPending = row.authorization_status === "pending_authorization";

          return (
            <ContextMenu
              triggerClassName={contextMenuTriggerClassName}
              items={[
                { label: "Ver contrato", onClick: () => openView(row) },
                ...(isPending
                  ? [
                      {
                        label: "Autorizar contrato",
                        onClick: () => openAuthorize(row),
                      },
                      {
                        label: "Rechazar contrato",
                        onClick: () => openReject(row),
                      },
                    ]
                  : []),
              ]}
            />
          );
        },
      },
    ],
    [openAuthorize, openReject, openView],
  );

  const isBusy = contractsQuery.isPending || PatchContract.isPending;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex min-w-0 w-full flex-col gap-4 sm:gap-6"
    >
      {isBusy && <Loader title="Cargando contratos..." />}

      <Breadcrumb items={breadcrumbItems} />

      <ModulePageHeader
        title="Autorización de Contratos"
        subtitle="Revisa, autoriza o rechaza los contratos enviados desde el módulo de Finanzas."
        activeLogo={activeLogo}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="Pendientes de autorización"
          value={String(summary.pending_authorization)}
          trend={`De ${summary.total} contrato(s) enviado(s)`}
          icon={<Clock size={28} />}
          borderColor="border-amber-600! dark:border-amber-500!"
        />

        <StatsCard
          title="Autorizados"
          value={String(summary.authorized)}
          trend="Contratos aprobados por Gerencia"
          icon={<CheckCircle2 size={28} />}
          borderColor="border-emerald-700! dark:border-emerald-500!"
        />

        <StatsCard
          title="Rechazados"
          value={String(summary.rejected)}
          trend="Devueltos a Finanzas para ajuste"
          icon={<XCircle size={28} />}
          borderColor="border-red-600! dark:border-red-500!"
        />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedFilters(draftFilters);
          setPageNumber(1);
        }}
        className="grid w-full min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <InputText
          label="N° contrato / cliente / bodega"
          labelClassName={labelClassName}
          placeholder="Buscar..."
          value={draftFilters.search}
          onChange={(event) =>
            setDraftFilters((previous) => ({
              ...previous,
              search: event.target.value,
            }))
          }
          className={inputClassName}
        />

        <Dropdown
          label="Estado de autorización"
          labelClassName={labelClassName}
          appearance="dark"
          options={MANAGEMENT_CONTRACT_STATUS_OPTIONS}
          value={draftFilters.authorization_status || null}
          onChange={(value) =>
            setDraftFilters((previous) => ({
              ...previous,
              authorization_status: String(value ?? ""),
            }))
          }
          className={inputClassName}
          valueClassName="text-black! dark:text-white!"
          placeholder="Todos los estados"
        />

        <div className="grid grid-cols-2 gap-3 sm:col-span-2">
          <FilterActions
            onClear={() => {
              setDraftFilters(initialFilters);
              setAppliedFilters(initialFilters);
              setPageNumber(1);
            }}
          />
        </div>
      </form>

      <div className="min-w-0 overflow-x-auto">
        <DataTable
          title="Contratos enviados a Gerencia"
          data={pageContracts}
          columns={columns}
          isLoading={contractsQuery.isFetching}
          getRowKey={(row) => row.contract_id}
          pagination={
            <Pagination
              currentPage={currentPage}
              pageSize={PAGE_SIZE}
              totalRecords={filteredContracts.length}
              onPageChange={setPageNumber}
              disabled={filteredContracts.length <= PAGE_SIZE}
            />
          }
        />
      </div>

      <ContractDetailModal
        isOpen={detailOpen}
        contract={selected}
        fileBlob={contractFileQuery.data ?? null}
        isLoadingFile={
          contractFileQuery.isLoading || contractFileQuery.isFetching
        }
        onClose={closeDetail}
      />

      <ConfirmModal
        isOpen={decision !== null}
        type={decision === "authorize" ? "APPROVE" : "REJECT"}
        title={
          decision === "authorize"
            ? `¿Deseas autorizar el contrato "${selected?.contract_number ?? ""}"?`
            : `¿Deseas rechazar el contrato "${selected?.contract_number ?? ""}"?`
        }
        buttonActionLabel={
          decision === "authorize" ? "Autorizar contrato" : "Rechazar contrato"
        }
        buttonActionClass={
          decision === "authorize"
            ? "bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!"
            : "bg-red-600! text-white!"
        }
        buttonCancelClass={CONFIRM_CANCEL_CLASS}
        hasObservation
        observationLabel={
          decision === "authorize"
            ? "Observación (opcional)"
            : "Motivo de rechazo"
        }
        isObservationRequired={decision === "reject"}
        onClose={closeDecision}
        handleFinalAction={handleConfirmDecision}
        isLoading={PatchContract.isPending}
      />

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        {AlertComponent}
      </AnimatedAlertWrapper>
    </m.div>
  );
};
