import { useState } from "react";
import {
  Alert,
  Badges,
  Button,
  ButtonRounded,
  Modal,
  ScrollArea,
  SectionHeader,
} from "@alpac/design-system";
import { ArrowLeftRight, Building2, CheckCircle2, MapPin } from "lucide-react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useAuth, useMyCompanies } from "@app/modules/auth/ui/hooks/useAuth";
import type { UserCompanyTenantResponse } from "@app/modules/auth/domain/ApiContract/Responses/user-company-tenant.response";
import { Loader } from "@app/shared/components/loaders/loader";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { useUserStore } from "@app/shared/stores/useUserStore";

export interface CompanySwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompanySwitcherModal({
  isOpen,
  onClose,
}: CompanySwitcherModalProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { companyId } = useUserStore();
  const { switchCompany } = useAuth();
  const { getMappedError } = useMappedError();
  const myCompaniesQuery = useMyCompanies(isOpen);

  const companies = myCompaniesQuery.data ?? [];

  const handleSelectCompany = async (company: UserCompanyTenantResponse) => {
    if (company.company_id === companyId || switchCompany.isPending) {
      onClose();
      return;
    }

    setErrorMessage(null);
    try {
      await switchCompany.mutateAsync(company.company_id);
      onClose();
    } catch (error) {
      const mapped = getMappedError(error as ApiErrorResponse);
      setErrorMessage(mapped.description);
    }
  };

  const loadErrorMessage = (() => {
    if (!myCompaniesQuery.isError) return null;
    const err = myCompaniesQuery.error as ApiErrorResponse | null;
    if (err?.status === 404) {
      return "El endpoint /auth/profiles aún no está desplegado en el servidor configurado en VITE_API_URL.";
    }
    return getMappedError(err as ApiErrorResponse).description;
  })();

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !switchCompany.isPending && onClose()}
      variant="default"
      size="lg"
      panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {switchCompany.isPending ? (
        <Loader title="Cambiando de empresa y creando nueva sesión..." />
      ) : null}

      {myCompaniesQuery.isPending && isOpen ? (
        <Loader title="Consultando empresas disponibles..." />
      ) : null}

      <ScrollArea contentClassName="pb-2">
        <div className="flex flex-col gap-4">
          <SectionHeader
            headerClassName="pr-10"
            title="Cambiar de empresa"
            subtitle="Selecciona la empresa con la que deseas trabajar."
          />

          {errorMessage ? (
            <Alert
              type="error"
              title="No se pudo cambiar de empresa"
              message={errorMessage}
              onClose={() => setErrorMessage(null)}
            />
          ) : null}

          {loadErrorMessage ? (
            <Alert
              type="warning"
              title="No se pudieron cargar tus empresas"
              message={loadErrorMessage}
            />
          ) : null}

          {!myCompaniesQuery.isPending &&
          !loadErrorMessage &&
          companies.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-neutral-600 dark:text-slate-400">
              No se encontraron empresas adicionales con perfil activo para tu cuenta.
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5">
            {companies.map((company) => {
              const isCurrent = company.company_id === companyId;
              return (
                <div
                  key={company.company_id}
                  onClick={() => handleSelectCompany(company)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void handleSelectCompany(company);
                    }
                  }}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors cursor-pointer ${
                    isCurrent
                      ? "border-alpac-primary-500 bg-alpac-primary-500/10 dark:border-alpac-primary-400"
                      : "border-slate-200 bg-white hover:border-alpac-primary-400 hover:bg-slate-50 dark:border-neutral-600 dark:bg-[#272b34] dark:hover:border-alpac-primary-400 dark:hover:bg-[#2f3440]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {company.image_url || company.neutral_image_url ? (
                      <img
                        src={
                          company.image_url || company.neutral_image_url || ""
                        }
                        alt={company.alias || company.company_name}
                        className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-1 border border-slate-200 dark:border-neutral-600"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-neutral-700 dark:text-slate-200">
                        <Building2 size={18} />
                      </div>
                    )}

                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {company.alias
                          ? `${company.alias} · ${company.company_name}`
                          : company.company_name}
                      </span>
                      {(company.branch_name || company.area_name) && (
                        <span className="inline-flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                          <MapPin size={12} />
                          {[company.branch_name, company.area_name]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isCurrent ? (
                      <div className="inline-flex items-center gap-1.5">
                        <CheckCircle2
                          size={16}
                          className="text-emerald-600 dark:text-emerald-400"
                        />
                        <Badges
                          label="Actual"
                          color="bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/40"
                        />
                      </div>
                    ) : (
                      <Badges
                        label="Cambiar"
                        color="bg-blue-500/15 text-blue-700 border border-blue-500/30 dark:text-blue-300 dark:border-blue-400/40"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </Modal>
  );
}

export interface CompanySwitcherProps {
  variant?: "navbar" | "menu";
  onMenuAction?: () => void;
}

export function CompanySwitcher({
  variant = "navbar",
  onMenuAction,
}: CompanySwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    onMenuAction?.();
    setIsOpen(true);
  };

  return (
    <>
      {variant === "navbar" ? (
        <ButtonRounded
          hasIcon
          icon={ArrowLeftRight}
          label="Cambiar empresa"
          className="focus:ring-[#286fe0]! focus:ring-offset-[#1568ed]! hover:bg-alpac-primary-500! hover:border-alpac-primary-500!"
          onClick={handleOpen}
        />
      ) : (
        <Button
          type="button"
          onClick={handleOpen}
          label="Cambiar empresa"
          size="medium"
          icon={<ArrowLeftRight size={16} />}
          className="w-full flex items-center gap-3 px-4 py-2 text-sm bg-transparent! text-slate-900! dark:text-slate-100! hover:bg-neutral-800! transition-colors"
        />
      )}

      <CompanySwitcherModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
