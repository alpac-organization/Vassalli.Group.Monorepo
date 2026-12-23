import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface CreateAssignmentCollaboratorBody {
  collaborator_id: string;
  role: number | string;
  assignment_collaborator_id?: string;
  is_deleted?: boolean;
}

export interface CreateAssignmentOutsourcedCrewBody {
  name?: string | null;
  identification_number?: string | null;
}

export interface CreateAssignmentOutsourcedMachineryBody {
  type?: number | string | null;
  supplier?: string | null;
  chasis?: string | null;
}

export interface CreateAssignmentMerchandiseBody {
  merchandise_id?: string | null;
  merchandise_presentation_id?: string | null;
  merchandise_description?: string | null;
  quantity?: number | null;
  weight?: number | null;
  package_count?: number | null;
  merchandise_type?: number | string | null;
  observations?: string | null;
  warehouse_id?: string | null;
  equipment_id?: string | null;
  collaborators?: CreateAssignmentCollaboratorBody[];
  has_outsourced_crew?: boolean;
  outsourced_crews?: CreateAssignmentOutsourcedCrewBody[];
  has_outsourced_machinery?: boolean;
  outsourced_machineries?: CreateAssignmentOutsourcedMachineryBody[];
}

export interface CreateAssignmentBody {
  customer_id: string;
  observations?: string | null;
  merchandises: CreateAssignmentMerchandiseBody[];
}

export interface CreateAssignmentRequest
  extends CreateAssignmentBody,
    BaseRequest {
  operational_order_id: string;
}
