import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface UpdateCollaboratorProfileDetailsRequest extends BaseRequest {
  
  /*
   * Numero de identificación del colaborador
   * @example "001-120395-0000X"
   * @required
   */
  identification_number: string;
  first_name?: string;
  second_name?: string;
  third_name?: string;
  first_surname?: string;
  second_surname?: string;
  is_time_clock_exempt?: boolean;
  does_work_saturdays?: boolean;
  personal_information?: UpdatePersonalInformationRequest;
  working_information?: UpdateWorkingInformationRequest;
  code_collaborator?: string;
  // salary_information?: UpdateSalaryInformationRequest;
}
export interface UpdatePersonalInformationRequest {
  address?: string;
  personal_email?: string;
  personal_phone_number?: string;
  marital_status?: number;
  departament_id?: number;
}
export interface UpdateTravelExpenseRequest {
  type_income_id: string;
  income_amount: number;
  currency?: CurrencyCode;
}
export interface UpdateWorkingInformationRequest {
  work_email?: string;
  work_phone_number?: string;
  branch_id?: string;
  area_id?: string;
  work_position_id?: string;
  cost_center_id?: string;
  daem?: string;
  inss_number?: string;
  bank_account_number?: string;
  has_depreciation?: boolean;
  depreciation_monthly_amount?: number;
  depreciation_currency?: CurrencyCode;
  depreciation_effective_date?: string;
  travel_expenses?: UpdateTravelExpenseRequest[];
}
// export interface UpdateSalaryInformationRequest {
//   salary?: number;
//   currency?: string | number;
//   salary_type?: number;
// }