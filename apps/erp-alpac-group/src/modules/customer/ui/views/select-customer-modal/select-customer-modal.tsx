import { useEffect, useMemo, useState } from "react";
import { Button, Checkbox, DataTable, InputText, Modal, Pagination, RadioButton, type TableColumn } from "@alpac/design-system";
import type { SelectableCustomer, SelectCustomerModalProps } from "@app/modules/customer/ui/views/select-customer-modal/select-customer-modal.types";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { Loader } from "@app/shared/components/loaders/loader";

const PAGE_SIZE = 5;
const primaryButtonClassName = "text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName = "text-[15px]! rounded-md! bg-slate-500! dark:bg-slate-700! text-white! dark:text-slate-300!";
const inputClassName = "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:placeholder:text-slate-500!";

export function SelectCustomerModal({ isOpen, onClose, onSelect, selectionType = "single", excludeCustomerIds = [] }: SelectCustomerModalProps) {
  const { companyId, moduleCode } = useUserStore();
  const { GetCustomers } = useCustomer();
  const [error, setError] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [tempSelected, setTempSelected] = useState<SelectableCustomer | null>(null);
  const [tempSelectedMultiple, setTempSelectedMultiple] = useState<SelectableCustomer[]>([]);

  const customersQuery = GetCustomers({ company_id: companyId, module_code: moduleCode, page_number: pageNumber, page_size: PAGE_SIZE }, { enabled: Boolean(isOpen && companyId && moduleCode) });

  const paginatedCustomers = useMemo(() => {
    const records = customersQuery.data?.data ?? [];
    const excluded = new Set(excludeCustomerIds);
    const available = records.filter((c) => !excluded.has(c.customer_id));
    const term = appliedSearch.trim().toLowerCase();
    if (!term) return available;
    return available.filter((c) => [c.legal_name, c.identification_number, c.cif_code].some(v => (v ?? "").toLowerCase().includes(term)));
  }, [appliedSearch, customersQuery.data, excludeCustomerIds]);

  const totalRecords = customersQuery.data?.total ?? 0;

  useEffect(() => { if (!isOpen) { setError(""); setPageNumber(1); setSearchTerm(""); setAppliedSearch(""); setTempSelected(null); setTempSelectedMultiple([]); } }, [isOpen]);
  const handleClose = () => { setError(""); setPageNumber(1); setSearchTerm(""); setAppliedSearch(""); setTempSelected(null); setTempSelectedMultiple([]); onClose(); };
  const handleToggleMultipleSelection = (customer: SelectableCustomer) => {
    setError("");
    setTempSelectedMultiple((prev) => prev.some(i => i.customer_id === customer.customer_id) ? prev.filter(i => i.customer_id !== customer.customer_id) : [...prev, customer]);
  };
  const handleConfirm = () => {
    if (selectionType === "multiple") {
      if (!tempSelectedMultiple.length) return setError("Seleccione al menos un cliente registrado.");
      onSelect(tempSelectedMultiple); handleClose(); return;
    }
    if (!tempSelected) return setError("Seleccione un cliente registrado.");
    onSelect([tempSelected]); handleClose();
  };

  const columnConfig: TableColumn<SelectableCustomer>[] = useMemo(() => [
    { key: "select", label: "", render: (row) => selectionType === "single"
      ? <RadioButton name="select-customer-single" checked={tempSelected?.customer_id === row.customer_id} onChange={() => { setError(""); setTempSelected(row); }} aria-label={`Seleccionar ${row.legal_name || row.customer_id}`} />
      : <Checkbox name="select-customer-multiple" checked={tempSelectedMultiple.some(i => i.customer_id === row.customer_id)} onChange={() => handleToggleMultipleSelection(row)} aria-label={`Seleccionar ${row.legal_name || row.customer_id}`} /> },
    { key: "legal_name", label: "Razón social", render: (r) => r.legal_name || "—" },
    { key: "cif_code", label: "CIF", render: (r) => r.cif_code || "—" },
    { key: "customer_type", label: "Tipo cliente", render: (r) => r.customer_type || "—" },
    { key: "identification_number", label: "Identificación", render: (r) => r.identification_number || "—" },
  ], [selectionType, tempSelected, tempSelectedMultiple]);

  const isLoading = customersQuery.isPending || customersQuery.isFetching;
  const hasSelection = selectionType === "multiple" ? tempSelectedMultiple.length > 0 : Boolean(tempSelected);
  const selectedCount = selectionType === "multiple" ? tempSelectedMultiple.length : Number(Boolean(tempSelected));

  return (
    <Modal isOpen={isOpen} onClose={handleClose} variant="form" size="5xl" title="Seleccionar cliente" description={selectionType === "multiple" ? "Elija uno o más clientes registrados." : "Elija un cliente registrado."}>
      {isLoading && <Loader title="Cargando clientes..." />}
      <div className="flex flex-col gap-6">
        {error ? <p className="m-0 text-sm text-red-500 dark:text-red-400">{error}</p> : null}
        <form onSubmit={(e) => { e.preventDefault(); setPageNumber(1); setAppliedSearch(searchTerm); }} className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
          <InputText label="Buscar cliente" labelClassName="text-black! dark:text-white!" placeholder="Nombre o identificación..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={inputClassName} />
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <Button type="submit" size="giant" className="w-full! sm:w-auto! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!" label="Aplicar filtros" />
            <Button type="button" size="giant" className="w-full! sm:w-auto! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!" label="Limpiar filtros" onClick={() => { setSearchTerm(""); setAppliedSearch(""); setPageNumber(1); }} />
          </div>
        </form>
        <DataTable title={selectedCount > 0 ? `Clientes (${selectedCount} seleccionados)` : "Clientes"} data={paginatedCustomers} columns={columnConfig}
          pagination={<Pagination currentPage={pageNumber} pageSize={PAGE_SIZE} totalRecords={totalRecords} onPageChange={setPageNumber} />} />
        <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" size="giant" label="Cancelar" className={`${secondaryButtonClassName} w-full! sm:w-auto!`} onClick={handleClose} />
          <Button type="button" size="giant" label="Seleccionar" disabled={isLoading || !paginatedCustomers.length || !hasSelection} className={`${primaryButtonClassName} w-full! sm:w-auto!`} onClick={handleConfirm} />
        </div>
      </div>
    </Modal>
  );
}
