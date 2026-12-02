import type { Allowance } from "@app/modules/payroll/ui/pages/collaborator-index/components/add-allowance-form/add-allowance-form.types";
import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface AddCollaboratorRequest extends BaseRequest {
  first_name: string;
  second_name?: string;
  third_name?: string;
  first_lastname: string;
  second_lastname?: string;
  identification_number: string;
  identification_type: number;
  gender: number;
  does_work_saturday: boolean;
  is_time_clock_exempt: boolean;
  personal_information: AddPersonalInformationRequest;
  working_information: AddWorkingInformationRequest;
  salary_information: AddSalaryInformationRequest;
  travel_expenses?: Allowance[];
}

interface AddPersonalInformationRequest {
  address?: string;
  personal_email?: string;
  personal_phone_number: string;
  departament: string;
  birthdate: string;
  marital_status: number;
}

interface AddWorkingInformationRequest {
  area_id: string;
  job_position_id: string;
  branch_id: number;
  bank_account_number?: string;
  work_email?: string;
  work_phone_number: string;
  daem?: string;
  inss_number?: string;
  entry_date: string;
  has_depreciation?: boolean;
  depreciation_monthly_amount?: number;
  depreciation_currency?: CurrencyCode;
}

interface AddSalaryInformationRequest {
  currency: number;
  salary: number;
  salary_type: number;
  sub_catalog_bank_id: number;
}
