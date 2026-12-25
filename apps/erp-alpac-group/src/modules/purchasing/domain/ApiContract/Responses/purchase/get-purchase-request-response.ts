import type { PriorityLevelType } from "@app/modules/purchasing/domain/enums/purchase-request-priority-level.enum";
import type { PurchaseRequestDestinationType } from "@app/modules/purchasing/domain/enums/purchase-request-destination.enum";
import type { PurchaseRequestStatusType } from "@app/modules/purchasing/domain/enums/purchase-request-status.enum";
import type { PurchaseRequestType } from "@app/modules/purchasing/domain/enums/purchase-request.enum";
import type { UserInformation } from "@app/shared/interfaces/organization-information/organization-information";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface GetPurchaseRequestResponse {
	code: string | null;
	purchase_request_id: string;
	request_date: string;
	revision_date: string | null;
	priority_level: PriorityLevelType;
	destination: PurchaseRequestDestinationType;
	request_type: PurchaseRequestType;
	request_status: PurchaseRequestStatusType;
	annulment_reason: string | null;
	work_area_name?: string | null;
	branch_name?: string | null;
	total_items_count?: number;
	quoted_items_count?: number;
	accepted_items_count?: number;
	min_required_suppliers?: number;
	quotation_progress_status?: "Pending" | "InProgress" | "Completed" | string;
	creator_user_information?: UserInformation | null;
	approved_by_user_information?: UserInformation | null;
	annulled_by_user_information: UserInformation | null;
	created_at: string;
}

export type GetPurchaseRequestResponseList =
	PaginateBaseResponse<GetPurchaseRequestResponse>;
