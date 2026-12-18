import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import {
	agencyService,
	type GetAgenciesRequest,
	type PagedAgenciesResponse,
	type RegisterAgencyRequest,
	type AgencyDto,
} from "@app/shared/services/agency";

export const AGENCIES_QUERY_KEY = "agencies";

export interface UseAgenciesOptions {
	enabled?: boolean;
}

export const useAgencies = (
	payload: GetAgenciesRequest | null,
	options?: UseAgenciesOptions,
) => {
	const queryClient = useQueryClient();

	const isEnabled =
		(options?.enabled ?? true) &&
		Boolean(payload?.company_id && payload?.module_code);

	const agenciesQuery = useQuery<PagedAgenciesResponse, ApiErrorResponse>({
		queryKey: [AGENCIES_QUERY_KEY, payload],
		queryFn: () => agencyService.getAgencies(payload as GetAgenciesRequest),
		enabled: isEnabled,
		staleTime: 1000 * 60 * 5,
		refetchOnWindowFocus: false,
		retry: 1,
	});

	const registerAgency = useMutation<AgencyDto, ApiErrorResponse, RegisterAgencyRequest>({
		mutationFn: (p) => agencyService.registerAgency(p),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [AGENCIES_QUERY_KEY] }),
	});

	return {
		agenciesQuery,
		agencies: agenciesQuery.data?.data ?? [],
		totalRecords: agenciesQuery.data?.total ?? 0,
		isLoading: agenciesQuery.isPending || agenciesQuery.isFetching,
		registerAgency,
	};
};