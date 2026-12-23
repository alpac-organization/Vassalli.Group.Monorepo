import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type { SalaryType } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/utils/utils_permissions";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
export interface CollaboratorProfilePersonalInformation {
  gender?: string;
  identification_type?: string | number | null;
  identification_number?: string;
  address?: string;
  personal_email?: string;
  personal_phone_number?: string;
  birthdate?: string;
  marital_status?: string;
  department?: string;
}

export interface AssignedTravelExpenseResponse {
  type_income_id: string;
  income_code: string;
  income_title: string;
  amount: number;
  currency: string;
}

interface CollaboratorProfileWorkingInformation {
  working_information_id?: string;
  daem?: string | null;
  inss_number?: string;
  bank_account_number?: string;
  work_area?: string;
  work_email?: string;
  work_phone_number?: string;
  job_position?: string;
  branch?: string;
  branch_code?: string;
  branch_id?: string;
  cost_center?: string | null;
  cost_center_id?: string | null;
  payroll_type?: PayrollType;
  entry_date?: string;
  has_depreciation?: boolean;
  depreciation_monthly_amount?: number | null;
  depreciation_currency?: CurrencyCode | null;
  depreciation_start_date?: string | null;
  travel_expenses?: AssignedTravelExpenseResponse[];
}

interface CollaboratorProfileSalaryInformation {
  salary?: number;
  currency?: string;
  salary_type?: SalaryType;
}

/**
 * @interface GetCollaboratorProfileDetailsResponse
 * @description Define la estructura de datos para la respuesta del perfil de detalles de colaboradores.
 */
export interface GetCollaboratorProfileDetailsResponse {
  /**
   * Id del colaborador
   * @example "123e4567-e89b-12d3-a456-426614174000"
   * @required
   */
  collaborator_id: string;

  /**
   * Código del colaborador
   * @example "XXX-XXXX"
   * @required
   */
  collaborator_code?: string;

  /**
   * Nombre completo del colaborador
   * @example "Juan Perez"
   * @required
   */
  full_name: string;

  /**
   * Estado del colaborador
   * @example "Activo"
   * @required
   */
  status?: string;

  /**
   * Posición de trabajo del colaborador
   * @example "Contador"
   * @required
   */
  work_position: string;

  /**
   * Si el colaborador está exento de marcar en el reloj
   */
  is_time_clock_exempt?: boolean;

  /**
   * Si el colaborador trabaja los días sábado
   */
  does_work_saturdays?: boolean;

  /**
   * Imagen del colaborador
   * @required
   */
  profile_picture_url?: string;
  personal_information: CollaboratorProfilePersonalInformation;
  working_information: CollaboratorProfileWorkingInformation;
  salary_information: CollaboratorProfileSalaryInformation;
}
