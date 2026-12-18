import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IncomesServices } from "@app/modules/payroll/infrastructure/services/incomes-services/IncomesServices";
import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { GetIncomeTypesRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/get-income-types.request";
import type { GetPayrollHolidayManagementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/get-payroll-holiday-management.request";
import type { CreateIncomeRequest } from "@app/modules/payroll/domain/ApiContract/Requests/incomes-requests/create-income.request";
import type { PayrollHolidayManagementResponse } from "@app/modules/payroll/domain/ApiContract/Responses/incomes-responses/get-payroll-holiday-management.response";

const incomeServices = new IncomesServices(httpHandler);

type IncomeTypesResponse = Awaited<
  ReturnType<typeof incomeServices.GetIncomesTypes>
>;

interface useIncomesProps {
  incomesTypesPayload?: GetIncomeTypesRequest;
  holidayManagementPayload?: GetPayrollHolidayManagementRequest;
}

export function useIncomes(props?: useIncomesProps) {
  const queryClient = useQueryClient();

  const GetIncomeTypes = useQuery<IncomeTypesResponse, ApiErrorResponse>({
    queryKey: ["incomes-types", props?.incomesTypesPayload],
    queryFn: () => incomeServices.GetIncomesTypes(props!.incomesTypesPayload!),
    enabled: Boolean(props?.incomesTypesPayload),
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const holidayPayload = props?.holidayManagementPayload;
  const GetPayrollHolidayManagement = useQuery<
    PayrollHolidayManagementResponse,
    ApiErrorResponse
  >({
    queryKey: ["payroll-holiday-management", holidayPayload],
    queryFn: () => incomeServices.GetPayrollHolidayManagement(holidayPayload!),
    enabled: Boolean(
      holidayPayload?.company_id &&
        holidayPayload?.module_code &&
        holidayPayload?.branch_id &&
        holidayPayload?.payroll_id,
    ),
    refetchOnWindowFocus: false,
    retry: false,
  });

  const CreateIncome = useMutation<void, ApiErrorResponse, CreateIncomeRequest>(
    {
      mutationFn: (payload: CreateIncomeRequest) =>
        incomeServices.CreateIncome(payload),
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: [
            "detailsPayroll",
            variables.company_id,
            variables.module_code,
          ],
        });
        queryClient.invalidateQueries({
          queryKey: ["payroll-holiday-management"],
        });
      },
    },
  );

  return { GetIncomeTypes, GetPayrollHolidayManagement, CreateIncome };
}
