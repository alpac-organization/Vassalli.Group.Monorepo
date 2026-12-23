import { useMemo, useState } from "react";
import { Dropdown, InputText, type Option } from "@alpac/design-system";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import {
  dropdownClassName,
  inputClassName,
  labelClassName,
} from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/utils/styles";
import type { AssignmentPageFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/types/assignment-page.types";
import {
  AssignmentOperationalStatus,
  AssignmentOperationalStatusLabels,
} from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/assignment-enums";

interface AssignmentFiltersProps {
  onApply: (filters: AssignmentPageFilters) => void;
  onClear: () => void;
}

const statusOptions: Option[] = [
  { value: "", label: "Todos" },
  { value: String(AssignmentOperationalStatus.Pending), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.Pending] },
  { value: String(AssignmentOperationalStatus.InProgress), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.InProgress] },
  { value: String(AssignmentOperationalStatus.OnHold), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.OnHold] },
  { value: String(AssignmentOperationalStatus.Downloaded), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.Downloaded] },
  { value: String(AssignmentOperationalStatus.AsignCompleted), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.AsignCompleted] },
  { value: String(AssignmentOperationalStatus.SentToStorage), label: AssignmentOperationalStatusLabels[AssignmentOperationalStatus.SentToStorage] },
];

export function AssignmentFilters({ onApply, onClear }: AssignmentFiltersProps) {
  const { companyId, moduleCode } = useUserStore();

  const [poCode, setPoCode] = useState("");
  const [receptionCode, setReceptionCode] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [status, setStatus] = useState("");
  const [customerId, setCustomerId] = useState("");

  const { GetCustomers } = useCustomer();
  const customersQuery = GetCustomers(
    { company_id: companyId ?? "", module_code: moduleCode ?? "", page_number: 1, page_size: 100 },
    { enabled: Boolean(companyId && moduleCode) },
  );

  const customerOptions: Option[] = useMemo(() => {
    const records = (customersQuery.data?.data ?? []).flat() as CustomerDto[];
    if (!Array.isArray(records)) return [{ value: "", label: "Todos" }];
    return [
      { value: "", label: "Todos" },
      ...records.map((customer) => ({
        value: customer.customer_id,
        label:
          customer.trade_name?.trim() ||
          customer.legal_name?.trim() ||
          "Cliente",
      })),
    ];
  }, [customersQuery.data]);

  const handleSearch = () => {
    onApply({
      po_code: poCode.trim(),
      reception_code: receptionCode.trim(),
      document_number: documentNumber.trim(),
      status,
      customer_id: customerId,
    });
  };

  const handleReset = () => {
    setPoCode("");
    setReceptionCode("");
    setDocumentNumber("");
    setStatus("");
    setCustomerId("");
    onClear();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div className="flex flex-col justify-center gap-2">
          <h3 className="p-0! m-0!">Filtros</h3>
          <small className="text-gray-500 dark:text-gray-300 text-[12px] sm:text-sm leading-snug">
            Filtra por PO, recepción, documento, cliente o estado.
          </small>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="flex flex-wrap gap-4 items-end"
      >
        <div className="flex flex-col min-w-0 w-full sm:w-[200px]">
          <InputText
            label="Código PO"
            labelClassName={labelClassName}
            placeholder="Ej. PO-04"
            value={poCode}
            onChange={(e) => setPoCode(e.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col min-w-0 w-full sm:w-[200px]">
          <InputText
            label="Recepción"
            labelClassName={labelClassName}
            placeholder="Código recepción"
            value={receptionCode}
            onChange={(e) => setReceptionCode(e.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col min-w-0 w-full sm:w-[220px]">
          <InputText
            label="No. Documento"
            labelClassName={labelClassName}
            placeholder="Número documento"
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col min-w-0 w-full sm:w-[220px]">
          <Dropdown
            label="Cliente"
            labelClassName={labelClassName}
            appearance="dark"
            placeholder="Todos"
            options={customerOptions}
            value={customerId || undefined}
            onChange={(v) => setCustomerId(v != null ? String(v) : "")}
            className={dropdownClassName}
          />
        </div>
        <div className="flex flex-col min-w-0 w-full sm:w-[200px]">
          <Dropdown
            label="Estado"
            labelClassName={labelClassName}
            appearance="dark"
            placeholder="Todos"
            options={statusOptions}
            value={status || undefined}
            onChange={(v) => setStatus(v != null ? String(v) : "")}
            className={dropdownClassName}
          />
        </div>

        <FilterActions onApply={handleSearch} onClear={handleReset} />
      </form>
    </div>
  );
}