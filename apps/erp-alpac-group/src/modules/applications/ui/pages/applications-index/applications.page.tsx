import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  AnimatedAlertWrapper,
  Breadcrumb,
  Button,
  Dropdown,
  InputText,
  Pagination,
} from "@alpac/design-system";
import { m, LazyMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useTheme } from "@alpac/design-system";
import { useApplications } from "@app/modules/applications/ui/hooks/useApplications";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { ApplicationsTable } from "./components/application-table/applications-table";
import { Loader } from "@app/shared/components/loaders/loader";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Controller } from "react-hook-form";
import { PermitApplicationTypeOptions } from "@app/modules/applications/domain/enums/permit-application-type.enum";
import { PermitApplicationStatusOptions } from "@app/modules/applications/domain/enums/permit-application-status.enum";
import { ApplicationModal } from "./components/application-modal/application-modal";
import { RoleEnum } from "@app/core/enums/role.enum";
import {
  formatCollaboratorCode,
  validateCollaboratorCode,
} from "@app/shared/utils/collaborator.utils";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { ManagerForm } from "./components/application-forms/manager-form/manager-form";

import type { ApplicationRequest } from "@app/modules/applications/domain/ApiContract/Requests/application.request";
import type { GetApplicationsResponse } from "@app/modules/applications/domain/ApiContract/Responses/get-application.response";
import { useBranchFilterOptions } from "@app/modules/payroll/ui/hooks/useBranchFilterOptions";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";

const loadFeatures = () =>
  import("framer-motion").then((res) => res.domAnimation);


const maxPageSize = 5;

const initialFilters: ApplicationRequest = {
  companie_id: "",
  module_code: "",
  full_name: "",
  branch_id: "all",
  page_size: maxPageSize,
  page_number: 1,
};

export const ApplicationsPage = function () {
  const navigate = useNavigate();

  const [filters, setFilters] = useState<ApplicationRequest>(initialFilters);
  // const [isNewPermissionRequestModalOpen, setIsNewPermissionRequestModalOpen] = useState(false);
  // Clave de la alerta que ya se ocultó (a los 3 s o al limpiar filtros).
  const [dismissedAlertKey, setDismissedAlertKey] = useState<string | null>(
    null,
  );

  const { theme } = useTheme();
  const { role } = useUserStore();
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const { companyId, moduleCode } = useUserStore();
  const { getMappedError } = useMappedError();
  const { baseUrl } = useBaseUrl();
  const { branchOptions } = useBranchFilterOptions();

  const {
    control,
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicationRequest>({
    defaultValues: initialFilters,
    shouldUnregister: false,
  });

  const isManager = role === RoleEnum.MANAGER;
  const isAdministrator = role === RoleEnum.ADMINISTRATOR;
  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;
  const isListEnabled: boolean = isAdministrator;
  const isDetailEnabled: boolean = isManager && !!filters.identification_number;

  const { GetApplicationsQuery, GetApplicationDetailQuery } = useApplications(
    {
      ...filters,
      companie_id: companyId,
      module_code: moduleCode,
      full_name: filters.full_name?.trim() || undefined,
      branch_id:
        filters.branch_id && filters.branch_id !== "all"
          ? filters.branch_id
          : undefined,
    },
    {
      enabled: isListEnabled,
      enabledDetail: isDetailEnabled,
    },
  );

  const applicationsData = useMemo(
    () =>
      isAdministrator
        ? (GetApplicationsQuery.data?.data ?? [])
        : GetApplicationDetailQuery.data
          ? [GetApplicationDetailQuery.data]
          : [],
    [
      isAdministrator,
      GetApplicationsQuery.data,
      GetApplicationDetailQuery.data,
    ],
  );
  const isLoading =
    GetApplicationsQuery.isLoading || GetApplicationDetailQuery.isLoading;

  const isFetching =
    GetApplicationsQuery.isFetching || GetApplicationDetailQuery.isFetching;

  const isSuccess =
    GetApplicationsQuery.isSuccess || GetApplicationDetailQuery.isSuccess;

  const isError =
    GetApplicationsQuery.isError || GetApplicationDetailQuery.isError;

  const queryErrors =
    GetApplicationsQuery.error || GetApplicationDetailQuery.error;

  // La alerta se deriva del estado de las consultas, sin guardarla en un efecto.
  const alertContent = useMemo(() => {
    if (isFetching) return null;

    if (
      applicationsData.length === 0 &&
      isSuccess &&
      isManager &&
      !!filters.identification_number
    ) {
      return {
        type: "error" as const,
        title: "Error",
        message: "No se encontraron solicitudes",
      };
    }

    if (isError && queryErrors) {
      return {
        type: "error" as const,
        title: "Error al cargar",
        message:
          getMappedError(queryErrors).description ||
          "Error al cargar las solicitudes",
      };
    }

    return null;
  }, [
    applicationsData,
    isFetching,
    isSuccess,
    isError,
    queryErrors,
    isManager,
    filters.identification_number,
    getMappedError,
  ]);

  // Cada consulta nueva genera una clave nueva, así la alerta vuelve a mostrarse.
  const alertKey = alertContent
    ? [
        alertContent.message,
        GetApplicationsQuery.dataUpdatedAt,
        GetApplicationsQuery.errorUpdatedAt,
        GetApplicationDetailQuery.dataUpdatedAt,
        GetApplicationDetailQuery.errorUpdatedAt,
      ].join("|")
    : null;

  useEffect(() => {
    if (!alertKey) return;
    const timer = setTimeout(() => setDismissedAlertKey(alertKey), 3000);
    return () => clearTimeout(timer);
  }, [alertKey]);

  const isAlertVisible = alertKey !== null && alertKey !== dismissedAlertKey;

  const onSubmit: SubmitHandler<ApplicationRequest> = async (data) => {
    setFilters((prev) => ({
      ...prev,
      ...data,
      page_number: 1,
    }));
  };

  const handleClearFilters = useCallback(() => {
    reset(initialFilters);
    setFilters(initialFilters);
    setDismissedAlertKey(alertKey);
  }, [reset, alertKey]);


  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page_number: page }));
  }, []);

  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState<GetApplicationsResponse>({} as GetApplicationsResponse);

  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {isFetching && (
          <Loader
            title={
              isAdministrator
                ? "Cargando Solicitudes..."
                : "Cargando Solicitud..."
            }
          />
        )}

        <div className="flex justify-start">
          <Breadcrumb
            items={[
              {
                label: "Dashboard",
                url: `${baseUrl}/`,
                onClick: (url) => navigate(url)
              },
              {
                label: "Solicitudes",
                url: `${baseUrl}/applications`,
                onClick: (url) => navigate(url),
              },
            ]}
          />
        </div>

        <div className="flex flex-col">
          <div className="flex justify-between items-center">
            <div className="flex flex-col justify-center">
              <h3 className="p-0! m-0!">
                {isManager ? "Búsqueda de Solicitudes" : "Lista de Solicitudes"}
              </h3>
            </div>
            <img
              className="h-12 sm:h-16 md:h-20 w-auto object-contain"
              src={activeLogo}
              alt="logo alpac"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-t-slate-600 dark:border-t-neutral-600">
          <div className="flex flex-col justify-center">
            <h3 className="p-0! m-0!">Filtros</h3>
            <small className="text-gray-500 dark:text-gray-300">
              {isManager
                ? "Filtre las solicitudes por identificación de colaborador."
                : "Filtre las solicitudes por nombre, sucursal, tipo o estado para encontrar información específica."}
            </small>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end"
        >
          {isManager && (
            <div className="flex flex-col">
              <InputText
                label="Identificación de Colaborador"
                className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!"
                labelClassName="text-black! dark:text-white!"
                type="text"
                placeholder="Ingrese la identificación del colaborador"
                errorVariant="tooltip"
                {...register("identification_number", {
                  required: "la identificación del colaborador es requerido",
                  validate: {
                    validateCode: (value?: string) =>
                      validateCollaboratorCode(value!),
                  },
                  onChange: (evt) => {
                    evt.target.value = formatCollaboratorCode(evt.target.value);
                  },
                })}
                error={errors.identification_number?.message}
              />
            </div>
          )}

          {isAdministrator && (
            <div className="flex flex-col">
              <InputText
                label="Nombre completo"
                className="w-full! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600! dark:placeholder:text-slate-500!"
                labelClassName="text-black! dark:text-white!"
                type="text"
                placeholder="Ingrese el nombre"
                {...register("full_name", {
                  required: false,
                  setValueAs: (value: string) =>
                    value ? value.toString().trim() : "",
                })}
              />
            </div>
          )}

          {isAdministrator && (
            <div className="flex flex-col">
              <Controller
                name="branch_id"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    label="Sucursal"
                    placeholder="Todas las sucursales"
                    appearance="dark"
                    labelClassName="text-black! dark:text-white!"
                    valueClassName="text-black! dark:text-white!"
                    className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                    options={branchOptions}
                  />
                )}
              />
            </div>
          )}

          {isAdministrator && (
            <div className="flex flex-col">
              <Controller
                name="type"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => {
                  return (
                    <Dropdown
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      label="Tipo de Solicitud"
                      appearance="dark"
                      placeholder="Seleccione un tipo de solicitud"
                      labelClassName="text-black! dark:text-white!"
                      valueClassName="text-black! dark:text-white!"
                      className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                      options={PermitApplicationTypeOptions ?? []}
                    />
                  );
                }}
              />
            </div>
          )}

          {isAdministrator && (
            <div className="flex flex-col">
              <Controller
                name="status"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => {
                  return (
                    <Dropdown
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      label="Estado de Solicitud"
                      placeholder="Seleccione un estado de solicitud"
                      appearance="dark"
                      labelClassName="text-black! dark:text-white!"
                      valueClassName="text-black! dark:text-white!"
                      className="w-full! focus:ring-2! focus:ring-green-50/50! rounded-md! text-[15px]! text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!"
                      options={PermitApplicationStatusOptions ?? []}
                    />
                  );
                }}
              />
            </div>
          )}

          <div className="flex flex-col">
            <Button
              type="submit"
              size="giant"
              className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              label="Aplicar filtros"
            />
          </div>

          <div className="flex flex-col">
            <Button
              type="button"
              size="giant"
              className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
              label="Limpiar filtros"
              onClick={handleClearFilters}
            />
          </div>
        </form>


        {isManager && applicationsData.length === 0 && !isLoading && (
          <div>
            <p className="h-[100px] rounded-xl border-2 border-dashed border-gray-400 dark:border-gray-600 flex items-center justify-center text-center text-gray-500 dark:text-gray-300">
              Debe ingresar el código del colaborador para ver las solicitudes
            </p>
          </div>
        )}

        {isManager &&
          applicationsData.length > 0 &&
          applicationsData.map((application) => (
            <div
              key={application.permit_apllication_id}
              className="flex flex-col gap-4"
            >
              <ManagerForm application={application} />
            </div>
          ))}

        <AnimatedAlertWrapper open={isAlertVisible}>
          <Alert
            type={alertContent?.type ?? "info"}
            title={alertContent?.title ?? ""}
            message={alertContent?.message ?? ""}
          />
        </AnimatedAlertWrapper>

        {isAdministrator && (
          <div className="flex flex-col">
            <ApplicationsTable
              data={applicationsData}
              onOpenApplicationDetailModal={(application) => {
                setSelectedApplication(application);
                setIsApplicationModalOpen(true);
              }}
              pagination={
                <Pagination
                  currentPage={GetApplicationsQuery.data?.page_number ?? 0}
                  pageSize={GetApplicationsQuery.data?.page_size ?? 0}
                  totalRecords={GetApplicationsQuery.data?.total ?? 0}
                  onPageChange={handlePageChange}
                  disabled={GetApplicationsQuery.isFetching}
                />
              }
            />
          </div>
        )}

        {isAdministrator && (
          <ApplicationModal
            application={selectedApplication}
            isOpen={isApplicationModalOpen}
            onClose={() => setIsApplicationModalOpen(false)}
          />
        )}
      </m.div>

    </LazyMotion>
  );
};
