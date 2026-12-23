import { Badges, Checkbox, RadioButton, type TableColumn } from "@alpac/design-system";

import type {
   CustomerSelectionType,
   SelectableCustomer,
} from "./select-customer-modal.types";

export const SELECT_CUSTOMER_PAGE_SIZE = 5;

export const filterCustomersLocally = (
   customers: SelectableCustomer[],
   searchTerm: string,
   excludeIds: Set<string>,
): SelectableCustomer[] => {
   const query = searchTerm.trim().toLowerCase();

   return customers.filter((customer) => {
      if (excludeIds.has(customer.customer_id)) return false;
      if (!query) return true;

      return [
         customer.legal_name,
         customer.trade_name,
         customer.cif_code,
         customer.identification_number,
         customer.customer_type,
      ].some((value) => (value ?? "").toLowerCase().includes(query));
   });
};

export interface BuildCustomerColumnsParams {
   selectionType: CustomerSelectionType;
   selectedIds: Set<string>;
   onSelectSingle: (customer: SelectableCustomer) => void;
   onToggleMultiple: (customer: SelectableCustomer) => void;
}

export const buildCustomerColumns = ({
   selectionType,
   selectedIds,
   onSelectSingle,
   onToggleMultiple,
}: BuildCustomerColumnsParams): TableColumn<SelectableCustomer>[] => [
   {
      key: "select",
      label: "",
      render: (row) => {
         const isChecked = selectedIds.has(row.customer_id);

         return (
            <div onClick={(event) => event.stopPropagation()}>
               {selectionType === "single" ? (
                  <RadioButton
                     name="select-customer-single"
                     checked={isChecked}
                     onChange={() => onSelectSingle(row)}
                     aria-label={`Seleccionar ${row.legal_name || row.customer_id}`}
                  />
               ) : (
                  <Checkbox
                     checked={isChecked}
                     onChange={() => onToggleMultiple(row)}
                     aria-label={`Seleccionar ${row.legal_name || row.customer_id}`}
                  />
               )}
            </div>
         );
      },
   },
   {
      key: "legal_name",
      label: "Razón social",
      render: (row) => (
         <span className="font-semibold text-slate-900 dark:text-slate-100">
            {row.legal_name || "—"}
         </span>
      ),
   },
   {
      key: "cif_code",
      label: "CIF",
      render: (row) => (
         <span className="text-slate-700 dark:text-slate-200">
            {row.cif_code || "—"}
         </span>
      ),
   },
   {
      key: "customer_type",
      label: "Tipo cliente",
      render: (row) =>
         row.customer_type ? (
            <Badges
               color="info"
               className="border border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
               label={row.customer_type}
            />
         ) : (
            <span className="text-slate-500">—</span>
         ),
   },
   {
      key: "identification_number",
      label: "Identificación",
      render: (row) => (
         <span className="text-slate-600 dark:text-slate-300">
            {row.identification_number || "—"}
         </span>
      ),
   },
];
