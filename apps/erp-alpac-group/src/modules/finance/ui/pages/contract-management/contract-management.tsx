import { useCallback, useMemo, useState } from "react";
import { m } from "framer-motion";
import {
  AnimatedAlertWrapper,
  Breadcrumb,
  Button,
  Modal,
  StatsCard,
} from "@alpac/design-system";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  FileSignature,
  XCircle,
} from "lucide-react";

import { formatDate } from "@app/shared/utils/string.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useModulePageHeader } from "@app/shared/hooks/useModulePageHeader";
import { Loader } from "@app/shared/components/loaders/loader";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { ModulePageHeader } from "@app/shared/components/module-page-header/module-page-header";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import { useWarehouse } from "@app/modules/warehouse/ui/hooks/useWarehouse";
import { useContracts } from "@app/modules/finance/ui/hooks/useContracts";
import { contractsSource } from "@app/modules/finance/Infrastructure/services/contract-services/contractServices.factory";
import { buildContractNumber } from "@app/modules/finance/domain/utils/contract-number.util";
import { CONTRACT_EXPIRING_DAYS } from "@app/modules/finance/domain/utils/contract-status.util";
import { ContractFilters } from "@app/modules/finance/ui/pages/contract-management/components/contract-filters/contract-filters";
import { ContractTable } from "@app/modules/finance/ui/pages/contract-management/components/contract-table/contract-table";
import { ContractFormModal } from "@app/modules/finance/ui/pages/contract-management/components/contract-form-modal/contract-form-modal";
import { ContractDetailModal } from "@app/modules/finance/ui/pages/contract-management/components/contract-detail-modal/contract-detail-modal";
import { fileToContractDocument } from "@app/modules/finance/ui/pages/contract-management/utils/contract-pdf.utils";
import {
  DEFAULT_CONTRACT_WAREHOUSES,
  extractContractErrorMessage,
  filterContracts,
  findActiveWarehouseContracts,
  getContractsSummary,
  resolveContractCustomer,
  resolveContractWarehouse,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";
import type { ContractPaymentFrequencyType } from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type {
  ContractConfirmAction,
  ContractFiltersValues,
  ContractFormMode,
  ContractFormValues,
} from "@app/modules/finance/ui/pages/contract-management/contract-management.types";

const PAGE_SIZE = 10;
const CUSTOMERS_PAGE_SIZE = 200;

const initialFilters: ContractFiltersValues = {
  search: "",
  customer_id: "",
  status: "",
  start_date: "",
  end_date: "",
};

const CONFIRM_CANCEL_CLASS =
  "bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!";

export const ContractManagement = () => {
  const { companyId, moduleCode } = useUserStore();
  const {
    alertState,
    handleRequestSuccess,
    handleRequestError,
    handleRequestWarning,
    AlertComponent,
  } = useAlertState();
  const { activeLogo, breadcrumbItems } = useModulePageHeader((baseUrl) => [
    { label: "Dashboard", url: `${baseUrl}/` },
    { label: "Gestión de contratos", url: `${baseUrl}/finance/contracts` },
  ]);

  const {
    GetContracts,
    GetContractFile,
    CreateContract,
    PatchContract,
    DeleteContract,
  } = useContracts();
  const { GetCustomers } = useCustomer();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<ContractFiltersValues>(initialFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<ContractFormMode>("create");
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmAction, setConfirmAction] =
    useState<ContractConfirmAction | null>(null);
  const [selected, setSelected] = useState<ContractDto | null>(null);
  const [isPreparingDocument, setIsPreparingDocument] = useState(false);
  const [subleasePrompt, setSubleasePrompt] = useState<{
    values: ContractFormValues;
    file: File | null;
    activeContracts: ContractDto[];
  } | null>(null);

  const contractsQueryPayload = useMemo(
    () => ({ company_id: companyId, module_code: moduleCode }),
    [companyId, moduleCode],
  );

  const customersQueryPayload = useMemo(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: 1,
      page_size: CUSTOMERS_PAGE_SIZE,
    }),
    [companyId, moduleCode],
  );

  const contractsQuery = GetContracts(contractsQueryPayload);
  const customersQuery = GetCustomers(customersQueryPayload);

  const warehousesQueryPayload = useMemo(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      is_active: true,
      page_number: 1,
      page_size: CUSTOMERS_PAGE_SIZE,
    }),
    [companyId, moduleCode],
  );
  const { GetWarehouses } = useWarehouse({
    getWarehousesPayload: warehousesQueryPayload,
  });

  const contractFileQuery = GetContractFile(
    {
      company_id: companyId,
      module_code: moduleCode,
      contract_id: selected?.contract_id ?? "",
    },
    {
      enabled: detailOpen && !!selected?.contract_id && !!selected?.document,
    },
  );

  const allContracts = contractsQuery.data?.data ?? [];

  const customerOptions = useMemo(() => {
    const map = new Map<string, string>();

    for (const customer of customersQuery.data?.data ?? []) {
      const label = customer.legal_name?.trim() || customer.trade_name?.trim();
      if (customer.customer_id && label) {
        map.set(customer.customer_id, label);
      }
    }

    for (const contract of allContracts) {
      if (contract.customer_id && !map.has(contract.customer_id)) {
        map.set(contract.customer_id, contract.customer_name);
      }
    }

    return Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((first, second) => first.label.localeCompare(second.label, "es"));
  }, [allContracts, customersQuery.data?.data]);

  const warehouseOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [
      ...DEFAULT_CONTRACT_WAREHOUSES,
    ];
    const seenLabels = new Set(
      options.map((option) => option.label.toLowerCase()),
    );

    for (const warehouse of GetWarehouses.data?.data ?? []) {
      const label = warehouse.code?.trim();
      if (warehouse.warehouse_id && label && !seenLabels.has(label.toLowerCase())) {
        seenLabels.add(label.toLowerCase());
        options.push({ value: warehouse.warehouse_id, label });
      }
    }

    for (const contract of allContracts) {
      const label = contract.warehouse_name?.trim();
      if (
        contract.warehouse_id &&
        label &&
        !seenLabels.has(label.toLowerCase())
      ) {
        seenLabels.add(label.toLowerCase());
        options.push({ value: contract.warehouse_id, label });
      }
    }

    return options;
  }, [GetWarehouses.data?.data, allContracts]);

  const summary = useMemo(
    () => getContractsSummary(allContracts),
    [allContracts],
  );

  const suggestedNumber = useMemo(
    () =>
      buildContractNumber(
        allContracts.map((contract) => contract.contract_number),
      ),
    [allContracts],
  );

  const filteredContracts = useMemo(
    () => filterContracts(allContracts, appliedFilters),
    [allContracts, appliedFilters],
  );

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

  const openCreate = useCallback(() => {
    setSelected(null);
    setFormMode("create");
    setFormOpen(true);
  }, []);

  const openView = useCallback((row: ContractDto) => {
    setSelected(row);
    setDetailOpen(true);
  }, []);

  const openEdit = useCallback((row: ContractDto) => {
    setSelected(row);
    setFormMode("edit");
    setFormOpen(true);
  }, []);

  const openRenew = useCallback((row: ContractDto) => {
    setSelected(row);
    setFormMode("renew");
    setFormOpen(true);
  }, []);

  const openSendToAuthorize = useCallback((row: ContractDto) => {
    setSelected(row);
    setConfirmAction("send_authorization");
  }, []);

  const openTerminate = useCallback((row: ContractDto) => {
    setSelected(row);
    setConfirmAction(row.is_terminated ? "reactivate" : "terminate");
  }, []);

  const openDelete = useCallback((row: ContractDto) => {
    setSelected(row);
    setConfirmAction("delete");
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setSubleasePrompt(null);
    setSelected(null);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setSelected(null);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmAction(null);
    setSelected(null);
  }, []);

  const handleApplyFilters = useCallback((filters: ContractFiltersValues) => {
    setAppliedFilters(filters);
    setPageNumber(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(initialFilters);
    setPageNumber(1);
  }, []);

  const persistContract = useCallback(
    async (
      values: ContractFormValues,
      file: File | null,
      isSublease: boolean,
    ) => {
      const { customer_id: customerId, customer_name: customerName } =
        resolveContractCustomer(values.customer_name, customerOptions, selected);
      const { warehouse_id: warehouseId, warehouse_name: warehouseName } =
        resolveContractWarehouse(
          values.warehouse_name,
          warehouseOptions,
          selected,
        );
      const amount = Number(values.amount);
      const notes = values.notes.trim() || null;

      setIsPreparingDocument(true);

      try {
        const document = file ? await fileToContractDocument(file) : undefined;

        if (formMode === "create") {
          if (!document) {
            handleRequestError("Adjunta el PDF firmado del contrato.");
            return;
          }

          await CreateContract.mutateAsync({
            company_id: companyId,
            module_code: moduleCode,
            contract_number: values.contract_number.trim(),
            customer_id: customerId,
            customer_name: customerName,
            warehouse_id: warehouseId,
            warehouse_name: warehouseName,
            product_to_store: values.product_to_store.trim(),
            product_presentation: values.product_presentation.trim() || null,
            tons_to_receive: Number(values.tons_to_receive),
            start_date: values.start_date,
            end_date: values.end_date,
            amount,
            currency: values.currency as ContractCurrencyType,
            payment_frequency:
              values.payment_frequency as ContractPaymentFrequencyType,
            notes,
            is_terminated: false,
            is_sublease: isSublease,
            document,
          });

          handleRequestSuccess(
            isSublease
              ? "Contrato de subarriendo registrado correctamente."
              : "Contrato registrado correctamente.",
          );
          closeForm();
          return;
        }

        if (!selected?.contract_id) return;

        await PatchContract.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          contract_id: selected.contract_id,
          contract_number: values.contract_number.trim(),
          customer_id: customerId,
          customer_name: customerName,
          warehouse_id: warehouseId,
          warehouse_name: warehouseName,
          product_to_store: values.product_to_store.trim(),
          product_presentation: values.product_presentation.trim() || null,
          tons_to_receive: Number(values.tons_to_receive),
          start_date: values.start_date,
          end_date: values.end_date,
          amount,
          currency: values.currency as ContractCurrencyType,
          payment_frequency:
            values.payment_frequency as ContractPaymentFrequencyType,
          notes,
          is_sublease: isSublease || Boolean(selected.is_sublease),
          ...(formMode === "renew" ? { is_terminated: false } : {}),
          ...(document ? { document } : {}),
        });

        handleRequestSuccess(
          formMode === "renew"
            ? "Contrato renovado correctamente."
            : "Contrato actualizado correctamente.",
        );
        closeForm();
      } catch (error) {
        const fallback =
          formMode === "create"
            ? "No se pudo registrar el contrato."
            : formMode === "renew"
              ? "No se pudo renovar el contrato."
              : "No se pudo actualizar el contrato.";

        handleRequestError(extractContractErrorMessage(error, fallback));
      } finally {
        setIsPreparingDocument(false);
      }
    },
    [
      CreateContract,
      PatchContract,
      closeForm,
      companyId,
      customerOptions,
      formMode,
      handleRequestError,
      handleRequestSuccess,
      moduleCode,
      selected,
      warehouseOptions,
    ],
  );

  const handleFormSubmit = useCallback(
    async (values: ContractFormValues, file: File | null) => {
      const activeContracts = findActiveWarehouseContracts(
        allContracts,
        values.warehouse_name,
        formMode === "create" ? null : selected?.contract_id,
      );

      if (activeContracts.length > 0) {
        setSubleasePrompt({ values, file, activeContracts });
        return;
      }

      await persistContract(values, file, false);
    },
    [allContracts, formMode, persistContract, selected?.contract_id],
  );

  const handleConfirmSublease = useCallback(async () => {
    if (!subleasePrompt) return;

    const { values, file } = subleasePrompt;
    setSubleasePrompt(null);
    await persistContract(values, file, true);
  }, [persistContract, subleasePrompt]);

  const handleCancelSublease = useCallback(() => {
    setSubleasePrompt(null);
    setFormOpen(false);
    setSelected(null);
    handleRequestWarning(
      "No se guardó ningún contrato porque la bodega ya se encuentra en arriendo.",
      "Subarriendo cancelado",
    );
  }, [handleRequestWarning]);

  const handleConfirmAction = useCallback(
    async (_type?: unknown, observation?: string) => {
      if (!selected?.contract_id || !confirmAction) return;

      try {
        if (confirmAction === "delete") {
          await DeleteContract.mutateAsync({
            company_id: companyId,
            module_code: moduleCode,
            contract_id: selected.contract_id,
          });
          handleRequestSuccess("Contrato eliminado correctamente.");
          closeConfirm();
          return;
        }

        if (confirmAction === "send_authorization") {
          await PatchContract.mutateAsync({
            company_id: companyId,
            module_code: moduleCode,
            contract_id: selected.contract_id,
            authorization_status: "pending_authorization",
            authorization_sent_at: new Date().toISOString(),
            authorization_reviewed_at: null,
            authorization_notes: observation?.trim() || null,
          });
          handleRequestSuccess(
            "Contrato enviado al módulo de Gerencia para su autorización.",
          );
          closeConfirm();
          return;
        }

        const nextTerminated = confirmAction === "terminate";

        await PatchContract.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          contract_id: selected.contract_id,
          is_terminated: nextTerminated,
        });

        handleRequestSuccess(
          nextTerminated
            ? "Contrato finalizado correctamente."
            : "Contrato reactivado correctamente.",
        );
        closeConfirm();
      } catch (error) {
        const fallback =
          confirmAction === "delete"
            ? "No se pudo eliminar el contrato."
            : confirmAction === "send_authorization"
              ? "No se pudo enviar el contrato a autorización."
              : confirmAction === "terminate"
                ? "No se pudo finalizar el contrato."
                : "No se pudo reactivar el contrato.";

        handleRequestError(extractContractErrorMessage(error, fallback));
      }
    },
    [
      DeleteContract,
      PatchContract,
      closeConfirm,
      companyId,
      confirmAction,
      handleRequestError,
      handleRequestSuccess,
      moduleCode,
      selected,
    ],
  );

  const confirmConfig = useMemo(() => {
    const label = selected?.contract_number ?? "";

    if (confirmAction === "delete") {
      return {
        type: "DELETE" as const,
        title: `¿Deseas eliminar el contrato "${label}"? Esta acción no se puede deshacer.`,
        buttonLabel: "Eliminar",
        buttonClass: "bg-red-600! text-white!",
        hasObservation: false,
      };
    }

    if (confirmAction === "send_authorization") {
      return {
        type: "SEND" as const,
        title: `¿Deseas enviar el contrato "${label}" al módulo de Gerencia para su autorización?`,
        buttonLabel: "Enviar a Autorizar",
        buttonClass: "bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!",
        hasObservation: true,
      };
    }

    if (confirmAction === "terminate") {
      return {
        type: "CANCEL" as const,
        title: `¿Deseas finalizar manualmente el contrato "${label}"?`,
        buttonLabel: "Finalizar contrato",
        buttonClass: "bg-amber-600! text-white!",
        hasObservation: false,
      };
    }

    return {
      type: "APPROVE" as const,
      title: `¿Deseas reactivar el contrato "${label}"?`,
      buttonLabel: "Reactivar contrato",
      buttonClass: "bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!",
      hasObservation: false,
    };
  }, [confirmAction, selected?.contract_number]);

  const isFormSubmitting =
    isPreparingDocument || CreateContract.isPending || PatchContract.isPending;
  const isConfirmLoading = DeleteContract.isPending || PatchContract.isPending;
  const isBusy = contractsQuery.isPending || isFormSubmitting || isConfirmLoading;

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
        title="Gestión de contratos"
        subtitle="Administra los contratos de clientes, su vigencia y documentos firmados."
        activeLogo={activeLogo}
      >
        <Button
          type="button"
          size="giant"
          label="Registrar contrato"
          icon={<FileSignature size={20} />}
          onClick={openCreate}
          className="w-full! sm:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
        />
      </ModulePageHeader>

      {contractsSource === "local" && (
        <p className="m-0! text-xs text-amber-700 dark:text-amber-300">
          Modo local (IndexedDB): los contratos y PDFs se guardan solo en este
          navegador mientras se habilita el API de contratos.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Vigentes"
          value={String(summary.active)}
          trend={`De ${summary.total} contrato(s) registrado(s)`}
          icon={<CheckCircle2 size={28} />}
          borderColor="border-emerald-700! dark:border-emerald-500!"
        />

        <StatsCard
          title="Por vencer"
          value={String(summary.expiring)}
          trend={`Vencen en los próximos ${CONTRACT_EXPIRING_DAYS} días`}
          icon={<AlertTriangle size={28} />}
          borderColor="border-amber-600! dark:border-amber-500!"
        />

        <StatsCard
          title="Vencidos"
          value={String(summary.expired)}
          trend="Requieren renovación o cierre"
          icon={<XCircle size={28} />}
          borderColor="border-red-600! dark:border-red-500!"
        />

        <StatsCard
          title="Finalizados"
          value={String(summary.terminated)}
          trend="Cerrados manualmente"
          icon={<Archive size={28} />}
          borderColor="border-slate-500! dark:border-slate-400!"
        />
      </div>

      <ContractFilters
        customers={customerOptions}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <ContractTable
        data={pageContracts}
        totalRecords={filteredContracts.length}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        isFetching={contractsQuery.isFetching}
        onPageChange={setPageNumber}
        onView={openView}
        onEdit={openEdit}
        onRenew={openRenew}
        onSendToAuthorize={openSendToAuthorize}
        onTerminate={openTerminate}
        onDelete={openDelete}
      />

      <ContractFormModal
        isOpen={formOpen}
        mode={formMode}
        contract={selected}
        existingContracts={allContracts}
        suggestedNumber={suggestedNumber}
        customers={customerOptions}
        warehouses={warehouseOptions}
        isSubmitting={isFormSubmitting}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <Modal
        isOpen={subleasePrompt !== null}
        onClose={handleCancelSublease}
        variant="warning"
        size="md"
        title="Bodega en arriendo"
      >
        {subleasePrompt && (
          <div className="flex flex-col gap-4">
            <p className="m-0! text-sm text-slate-700 dark:text-slate-200">
              La bodega{" "}
              <strong>{subleasePrompt.values.warehouse_name}</strong> ya se
              encuentra en arriendo con contrato activo:
            </p>

            <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-900/20 dark:text-amber-200">
              {subleasePrompt.activeContracts.map((activeContract) => (
                <div
                  key={activeContract.contract_id}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-semibold">
                    {activeContract.contract_number} ·{" "}
                    {activeContract.customer_name}
                  </span>
                  <span className="tabular-nums">
                    Vigente hasta {formatDate(activeContract.end_date)}
                  </span>
                </div>
              ))}
            </div>

            <p className="m-0! text-sm font-medium text-slate-800 dark:text-slate-100">
              ¿Deseas subarrendar esta bodega y continuar guardando el contrato?
            </p>

            <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                size="giant"
                label="No"
                onClick={handleCancelSublease}
                disabled={isFormSubmitting}
                className={`w-full sm:w-auto! text-[15px]! rounded-md! ${CONFIRM_CANCEL_CLASS}`}
              />
              <Button
                type="button"
                size="giant"
                label="Sí, subarrendar"
                onClick={() => void handleConfirmSublease()}
                isLoading={isFormSubmitting}
                disabled={isFormSubmitting}
                className="w-full sm:w-auto! text-[15px]! rounded-md! bg-amber-600! hover:bg-amber-700! text-white!"
              />
            </div>
          </div>
        )}
      </Modal>

      <ContractDetailModal
        isOpen={detailOpen}
        contract={selected}
        fileBlob={contractFileQuery.data ?? null}
        isLoadingFile={contractFileQuery.isLoading || contractFileQuery.isFetching}
        onClose={closeDetail}
      />

      <ConfirmModal
        isOpen={confirmAction !== null}
        type={confirmConfig.type}
        title={confirmConfig.title}
        buttonActionLabel={confirmConfig.buttonLabel}
        buttonActionClass={confirmConfig.buttonClass}
        buttonCancelClass={CONFIRM_CANCEL_CLASS}
        hasObservation={confirmConfig.hasObservation}
        observationLabel="Nota para Gerencia (opcional)"
        isObservationRequired={false}
        onClose={closeConfirm}
        handleFinalAction={handleConfirmAction}
        isLoading={isConfirmLoading}
      />

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        {AlertComponent}
      </AnimatedAlertWrapper>
    </m.div>
  );
};
