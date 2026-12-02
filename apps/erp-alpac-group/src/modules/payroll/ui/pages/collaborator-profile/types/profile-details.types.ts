export interface PersonalFormData {
   first_name?: string;
   second_name?: string;
   third_name?: string;
   first_surname?: string;
   second_surname?: string;
   identification_number?: string;
   gender?: string;
   marital_status?: string;
   birthdate?: string;
   address?: string;
   personalEmail?: string;
   personalPhone?: string;
   department_id?: string;
   department?: string;
   code_collaborator?: string;   
}

export interface WorkFormData {
   entry_date?: string;
   jobPosition: string;
   workArea: string;
   workEmail?: string;
   workPhoneNumber?: string;
   inssNumber?: string;
   bankAccountNumber?: string;
   bankName?: string;
   branchName?: string;
   salaryAmount?: string;
   currency?: string;
   salaryType?: string;
   isTimeClockExempt?: boolean;
   doesWorkSaturdays?: boolean;
   hasDepreciation?: boolean;
   depreciationAmount?: string;
   depreciationCurrency?: string;
}

/*export interface ProfileSummary {
   displayName: string;
   logoSrc: string;
   companyName?: string;
   className?: string;
}*/
