import type { CollaboratorRequest } from "@app/modules/payroll/domain/ApiContract/Requests/collaborator-requests/collaborator.request";

export type PayrollCollaboratorFilterFields = Pick<
  CollaboratorRequest,
  "identification_number" | "full_name"
> & { work_area: string; job_position: string };