import { useQuery } from "@tanstack/react-query";
import { httpHandler, warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  MerchandiseCatalogServices,
  type CatalogMerchandise,
  type CatalogPresentation,
  type CreateCatalogMerchandiseRequest,
  type CreateCatalogPresentationsRequest,
  type MerchandisePresentationsRequest,
} from "@app/modules/warehouse/infrastructure/services/warehouse-services/warehouse-managua/MerchandiseCatalogServices";

export type CatalogCollaborator = {
  collaborator_id: string;
  full_name: string | null;
  collaborator_code?: string | null;
};

type CollaboratorsPage = {
  data: CatalogCollaborator[];
  total_records: number;
};

const merchandiseCatalogServices = new MerchandiseCatalogServices(
  warehouseHttpHandler,
);

const getPresentations = (payload: MerchandisePresentationsRequest) =>
  merchandiseCatalogServices.getPresentations(payload);

const createMerchandise = (payload: CreateCatalogMerchandiseRequest) =>
  merchandiseCatalogServices.createMerchandise(payload);

const createPresentations = (payload: CreateCatalogPresentationsRequest) =>
  merchandiseCatalogServices.createPresentations(payload);

type UseMerchandiseCatalogProps = {
  enabled?: boolean;
  merchandiseId?: string;
  enablePresentations?: boolean;
  collaboratorsEnabled?: boolean;
};

export const useMerchandiseCatalog = (
  props?: UseMerchandiseCatalogProps,
) => {
  const {
    enabled = true,
    merchandiseId,
    enablePresentations = false,
    collaboratorsEnabled = false,
  } = props ?? {};
  const { companyId, moduleCode, branchId } = useUserStore();

  const GetMerchandises = useQuery<CatalogMerchandise[]>({
    queryKey: ["warehouse-merchandises", companyId, moduleCode],
    queryFn: () =>
      merchandiseCatalogServices.getMerchandises({
        company_id: companyId ?? "",
        module_code: moduleCode ?? "",
      }),
    enabled: Boolean(enabled && companyId && moduleCode),
    staleTime: 300000,
  });

  const GetPresentations = useQuery<CatalogPresentation[]>({
    queryKey: ["warehouse-presentations", companyId, moduleCode, merchandiseId],
    queryFn: () =>
      merchandiseCatalogServices.getPresentations({
        company_id: companyId ?? "",
        module_code: moduleCode ?? "",
        merchandise_id: merchandiseId ?? "",
      }),
    enabled: Boolean(
      enablePresentations && companyId && moduleCode && merchandiseId,
    ),
    staleTime: 300000,
  });

  // Colaboradores activos de la sucursal desde nómina (Manager API).
  const GetCatalogCollaborators = useQuery<CatalogCollaborator[]>({
    queryKey: ["payroll-collaborators", companyId, moduleCode, branchId],
    queryFn: async () => {
      const url = `/companies/${companyId}/modules/${moduleCode}/collaborators`;
      const params = {
        ...(branchId ? { branch_id: branchId } : {}),
        status: 1,
        page_size: 100,
      };
      const first = await httpHandler.get<CollaboratorsPage>(url, {
        params: { ...params, page_number: 1 },
      });
      let all = first.data ?? [];
      const totalPages = Math.ceil((first.total_records ?? all.length) / 100);
      if (totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, i) =>
            httpHandler.get<CollaboratorsPage>(url, {
              params: { ...params, page_number: i + 2 },
            }),
          ),
        );
        all = [...all, ...rest.flatMap((r) => r.data ?? [])];
      }
      return all;
    },
    enabled: Boolean(companyId && moduleCode && collaboratorsEnabled),
    staleTime: 300000,
  });

  return {
    GetMerchandises,
    GetPresentations,
    GetCatalogCollaborators,
    getPresentations,
    createMerchandise,
    createPresentations,
  };
};
