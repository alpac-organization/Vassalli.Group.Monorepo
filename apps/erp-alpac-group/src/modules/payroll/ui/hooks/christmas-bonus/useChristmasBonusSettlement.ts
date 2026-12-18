import { httpHandler } from "@app/core/adapters";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { CalculateAnnualSettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/calculate-annual-settlement.request";
import type { GetSettlementDetailsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlement-details.request";
import type { GetSettlementsRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/get-settlements.request";
import type { PaySettlementBatchRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement-batch.request";
import type { PaySettlementRequest } from "@app/modules/payroll/domain/ApiContract/Requests/christmas-bonus-requests/pay-settlement.request";
import type {
  ChristmasBonusAnnualBatchResultDto,
  ChristmasBonusPayBatchResultDto,
  ChristmasBonusSettlementDto,
} from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { ChristmasBonusServices } from "@app/modules/payroll/infrastructure/services/christmas-bonus-services/ChristmasBonusServices";
import { fetchAllPaginatedItems } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/export-christmas-bonus-excel";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

const christmasBonusServices = new ChristmasBonusServices(httpHandler);

export const fetchAllChristmasBonusSettlements = (
  filters: Omit<GetSettlementsRequest, "page_number" | "page_size">,
): Promise<ChristmasBonusSettlementDto[]> =>
  fetchAllPaginatedItems((pageNumber, pageSize) =>
    christmasBonusServices.getSettlements({
      ...filters,
      page_number: pageNumber,
      page_size: pageSize,
    }),
  );

const SETTLEMENTS_STALE_TIME = 1000 * 60 * 2;
const CYCLES_STALE_TIME = 1000 * 60 * 30;

export const useChristmasBonusCycles = (companyId?: string, moduleCode?: string) =>
  useQuery({
    queryKey: ["christmas-bonus-cycles", companyId, moduleCode],
    queryFn: () =>
      christmasBonusServices.getCycles({
        company_id: companyId!,
        module_code: moduleCode!,
      }),
    staleTime: CYCLES_STALE_TIME,
    enabled: hasBaseParams({ company_id: companyId, module_code: moduleCode }),
    refetchOnWindowFocus: false,
    retry: 1,
  });

export type UseChristmasBonusSettlementProps = {
  settlementsFilters?: GetSettlementsRequest;
  settlementDetailFilters?: GetSettlementDetailsRequest;
};

const hasBaseParams = (filters?: { company_id?: string; module_code?: string }) =>
  Boolean(filters?.company_id?.trim() && filters.module_code?.trim());

const isSettlementsListEnabled = (filters?: GetSettlementsRequest) =>
  hasBaseParams(filters) && Boolean(filters?.page_number);

const isSettlementDetailsEnabled = (filters?: GetSettlementDetailsRequest) =>
  hasBaseParams(filters) && Boolean(filters?.settlement_id);

const invalidateSettlementQueries = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({
    queryKey: ["christmas-bonus-settlements"],
    refetchType: "all",
  });
  queryClient.invalidateQueries({
    queryKey: ["christmas-bonus-settlement-details"],
    refetchType: "all",
  });
};

export const useChristmasBonusSettlement = (
  props?: UseChristmasBonusSettlementProps,
) => {
  const queryClient = useQueryClient();

  const { settlementsFilters, settlementDetailFilters } = props || {};

  const GetSettlements = useQuery({
    queryKey: ["christmas-bonus-settlements", settlementsFilters],
    queryFn: () => christmasBonusServices.getSettlements(settlementsFilters!),
    staleTime: SETTLEMENTS_STALE_TIME,
    enabled: isSettlementsListEnabled(settlementsFilters),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 1,
  });

  const GetSettlementDetails = useQuery({
    queryKey: ["christmas-bonus-settlement-details", settlementDetailFilters],
    queryFn: () =>
      christmasBonusServices.getSettlementDetails(settlementDetailFilters!),
    enabled: isSettlementDetailsEnabled(settlementDetailFilters),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const CalculateAnnualSettlement = useMutation<
    ChristmasBonusAnnualBatchResultDto,
    ApiErrorResponse,
    CalculateAnnualSettlementRequest
  >({
    mutationKey: ["christmas-bonus-calculate-annual"],
    mutationFn: (payload) =>
      christmasBonusServices.calculateAnnualSettlement(payload),
    onSuccess: () => invalidateSettlementQueries(queryClient),
  });

  const PaySettlement = useMutation<
    ChristmasBonusSettlementDto,
    ApiErrorResponse,
    PaySettlementRequest
  >({
    mutationKey: ["christmas-bonus-pay-settlement"],
    mutationFn: (payload) => christmasBonusServices.paySettlement(payload),
    onSuccess: () => invalidateSettlementQueries(queryClient),
  });

  const PaySettlementBatch = useMutation<
    ChristmasBonusPayBatchResultDto,
    ApiErrorResponse,
    PaySettlementBatchRequest
  >({
    mutationKey: ["christmas-bonus-pay-settlement-batch"],
    mutationFn: (payload) => christmasBonusServices.paySettlementBatch(payload),
    onSuccess: () => invalidateSettlementQueries(queryClient),
  });

  return {
    GetSettlements,
    GetSettlementDetails,
    CalculateAnnualSettlement,
    PaySettlement,
    PaySettlementBatch,
  };
};
