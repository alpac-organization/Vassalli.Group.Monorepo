import { useCallback, useMemo, useState } from "react";
import { m } from "framer-motion";
import { AnimatedAlertWrapper, Breadcrumb, Button } from "@alpac/design-system";
import { UserRoundPlusIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { Loader } from "@app/shared/components/loaders/loader";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import type { CustomerDto, CustomerFiltersValues, CustomerFormValues } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";
import { CustomerTable } from "@app/modules/finance/ui/pages/customer-management/components/customer-table/customer-table";
import { CustomerFormModal } from "@app/modules/finance/ui/pages/customer-management/components/customer-form-modal/customer-form-modal";
import { CustomerDetailModal } from "@app/modules/finance/ui/pages/customer-management/components/customer-detail-modal/customer-detail-modal";
import { CustomerFilters } from "@app/modules/finance/ui/pages/customer-management/components/customer-filters/customer-filters";

const PAGE_SIZE = 10;
const initialFilters: CustomerFiltersValues = { legal_name: "", identification_number: "", customer_type: "" };

export const CustomerManagement = () => {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { companyId, moduleCode } = useUserStore();
  const { alertState, handleRequestSuccess, handleRequestError, AlertComponent } = useAlertState();
  const { GetCustomers, GetCustomerDetail, RegisterCustomer, PatchCustomer, DeleteCustomer, GetConsignees } = useCustomer();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] = useState<CustomerFiltersValues>(initialFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailEditing, setDetailEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<CustomerDto | null>(null);

  const customerQueryPayload = useMemo(() => ({
    company_id: companyId,
    module_code: moduleCode,
    page_number: pageNumber,
    page_size: PAGE_SIZE,
    legal_name: appliedFilters.legal_name.trim() || undefined,
    identification_number: appliedFilters.identification_number.trim() || undefined,
    customer_type: appliedFilters.customer_type || undefined,
  }), [appliedFilters.customer_type, appliedFilters.identification_number, appliedFilters.legal_name, companyId, moduleCode, pageNumber]);

  const customersQuery = GetCustomers(customerQueryPayload);
  const detailQuery = GetCustomerDetail(
    { company_id: companyId, module_code: moduleCode, customer_id: selected?.customer_id ?? "" },
    { enabled: detailOpen && !!selected?.customer_id }
  );
  const consigneesQuery = GetConsignees({ company_id: companyId, module_code: moduleCode, page_number: 1, page_size: 100 }, { enabled: formOpen || detailOpen });

  const customers = customersQuery.data?.data ?? [];
  const total = customersQuery.data?.total ?? 0;
  const consignees = consigneesQuery.data?.data ?? [];

  const openCreate = useCallback(() => { setSelected(null); setFormOpen(true); }, []);
  const openEdit = useCallback((row: CustomerDto) => { setSelected(row); setDetailEditing(true); setDetailOpen(true); }, []);
  const openDetail = useCallback((row: CustomerDto) => { setSelected(row); setDetailEditing(false); setDetailOpen(true); }, []);
  const openDelete = useCallback((row: CustomerDto) => { setSelected(row); setDeleteOpen(true); }, []);

  const closeForm = useCallback(() => { setFormOpen(false); setSelected(null); }, []);
  const closeDetail = useCallback(() => { setDetailOpen(false); setDetailEditing(false); setSelected(null); }, []);
  const closeDelete = useCallback(() => { setDeleteOpen(false); setSelected(null); }, []);

  const handleSubmit = useCallback((values: CustomerFormValues) => {
    const base = {
      company_id: companyId, module_code: moduleCode,
      legal_name: values.legal_name.trim(),
      identification_number: values.identification_number?.trim() || null,
      identification_type: values.identification_type || null,
      customer_type: values.customer_type,
      consignee_id: values.consignee_id || null,
      credit_days: Number(values.credit_days || 0),
      grace_days: Number(values.grace_days || 0),
      phone: values.phone?.trim() || null,
      address: values.address?.trim() || null,
    };

    if (selected?.customer_id) {
      return new Promise<void>((resolve, reject) => {
        PatchCustomer.mutate({ ...base, customer_id: selected.customer_id, clear_consignee: !values.consignee_id }, {
          onSuccess: () => { handleRequestSuccess("Cliente actualizado correctamente."); resolve(); },
          onError: (e) => { handleRequestError(e?.error?.description ?? "No se pudo actualizar el cliente."); reject(e); },
        });
      });
    } else {
      RegisterCustomer.mutate(base as any, {
        onSuccess: () => { handleRequestSuccess("Cliente registrado correctamente."); closeForm(); },
        onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo registrar el cliente."),
      });
    }
  }, [PatchCustomer, RegisterCustomer, closeDetail, closeForm, companyId, handleRequestError, handleRequestSuccess, moduleCode, selected]);

  const handleDelete = useCallback(() => {
    if (!selected?.customer_id) return;
    DeleteCustomer.mutate({ company_id: companyId, module_code: moduleCode, customer_id: selected.customer_id }, {
      onSuccess: () => { handleRequestSuccess("Cliente eliminado correctamente."); closeDelete(); },
      onError: (e) => handleRequestError(e?.error?.description ?? "No se pudo eliminar el cliente."),
    });
  }, [DeleteCustomer, closeDelete, companyId, handleRequestError, handleRequestSuccess, moduleCode, selected]);

  const handleApplyFilters = useCallback((filters: CustomerFiltersValues) => {
    setAppliedFilters(filters);
    setPageNumber(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(initialFilters);
    setPageNumber(1);
  }, []);

  const isBusy = customersQuery.isPending || RegisterCustomer.isPending || PatchCustomer.isPending || DeleteCustomer.isPending;

  return (
    <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}
      className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full">
      {isBusy && <Loader title="Cargando clientes..." />}

      <Breadcrumb items={[
        { label: "Dashboard", url: `${baseUrl}/`, onClick: navigate },
        { label: "Gestión de clientes", url: `${baseUrl}/finance/customers`, onClick: navigate },
      ]} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0! text-xl! font-semibold! text-slate-800 dark:text-white">Gestión de clientes</h1>
          <p className="m-0! text-sm! text-slate-500 dark:text-slate-400">Administra los clientes registrados en el sistema.</p>
        </div>
        <Button type="button" size="giant" label="Registrar cliente" icon={<UserRoundPlusIcon size={20} />} onClick={openCreate}
          className="w-full! sm:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!" />
      </div>

      <CustomerFilters onApply={handleApplyFilters} onClear={handleClearFilters} />

      <CustomerTable
        data={customers} totalRecords={total} currentPage={pageNumber} pageSize={PAGE_SIZE}
        isFetching={customersQuery.isFetching} onPageChange={setPageNumber}
        onView={openDetail} onEdit={openEdit} onDelete={openDelete}
      />

      <CustomerFormModal isOpen={formOpen} onClose={closeForm} onSubmit={handleSubmit}
        isSubmitting={RegisterCustomer.isPending || PatchCustomer.isPending}
        customer={formOpen && selected ? detailQuery.data ?? null : null}
        consignees={consignees} />

      <CustomerDetailModal
        isOpen={detailOpen}
        onClose={closeDetail}
        onSubmit={handleSubmit}
        isSubmitting={PatchCustomer.isPending}
        customer={detailQuery.data}
        isLoading={detailQuery.isPending}
        consignees={consignees}
        initialEditing={detailEditing}
      />

      <ConfirmModal isOpen={deleteOpen} type="DELETE" title={`¿Deseas eliminar al cliente "${selected?.legal_name ?? ""}"?`}
        buttonActionLabel="Eliminar" buttonActionClass="bg-red-600! text-white!" buttonCancelClass="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
        onClose={closeDelete} handleFinalAction={handleDelete} isLoading={DeleteCustomer.isPending} />

      <AnimatedAlertWrapper open={alertState?.open ?? false}>
        {AlertComponent}
      </AnimatedAlertWrapper>
    </m.div>
  );
};
