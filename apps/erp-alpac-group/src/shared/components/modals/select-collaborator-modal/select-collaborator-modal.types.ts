import type { GetCollaboratorProfileDetailsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborator-profile.response";

export interface SelectCollaboratorModalProps {
   isOpen: boolean;
   onClose: () => void;
   onSelect: (collaborator: GetCollaboratorProfileDetailsResponse) => void;
   selectedCollaboratorId?: string | null;
}
