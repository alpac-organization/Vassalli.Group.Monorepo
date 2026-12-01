import { Button } from "@alpac/design-system";
import { UserRoundPlusIcon } from "lucide-react";
import { useCallback, useState } from "react";
import type { CustomerTabProps } from "@app/modules/warehouse/ui/warehouse-corinto/views/administrative-section-views/customer-tab/customer-tab.types";
import { CustomerModal } from "@app/modules/warehouse/ui/warehouse-corinto/views/administrative-section-views/customer-tab/components/customer-modal/customer-modal";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import type { CustomerDto } from "@app/modules/customer/domain/ApiContract/Responses/customer-responses/get-customer.response";
import { CustomerTable } from "@app/modules/warehouse/ui/warehouse-corinto/views/administrative-section-views/customer-tab/components/customer-table/customer-table";

export const CustomerTab = ({ }: CustomerTabProps) => {

	const { companyId, moduleCode } = useUserStore();

	const { GetCustomers } = useCustomer();
	const [pageNumber, setPageNumber] = useState(1);
	const [_selected, setSelected] = useState<CustomerDto | null>(null);

	const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

	const { data } = GetCustomers({ company_id: companyId, module_code: moduleCode, page_number: pageNumber, page_size: 10 });

	const handleCreateCustomer = useCallback(() => {
		setIsCustomerModalOpen(true);
	}, []);

	return (
		<div>
			<Button
				type="button"
				size="giant"
				label="Registrar Cliente Nuevo"
				icon={<UserRoundPlusIcon size={20} />}
				className="w-full! md:w-auto! mb-4! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
				onClick={handleCreateCustomer}
			/>

			<CustomerTable data={data} onPageChange={setPageNumber} onSelect={setSelected} />

			<CustomerModal
				isOpen={isCustomerModalOpen}
				onClose={() => { setIsCustomerModalOpen(false); setSelected(null); }}
				customer={_selected}
			/>
		</div>
	);
}