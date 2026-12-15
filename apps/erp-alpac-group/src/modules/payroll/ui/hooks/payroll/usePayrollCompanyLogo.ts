import { useEffect, useMemo } from "react";
import { useTheme } from "@alpac/design-system";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";

type CompanyLike = {
  company_id: string;
  alias?: string | null;
  image_url?: string | null;
  neutral_image_url?: string | null;
};

export const resolveCompanyLogo = (
  companies: unknown,
  companyId: string | null | undefined,
  isDark: boolean,
): string | undefined => {
  if (!Array.isArray(companies)) return undefined;
  const list = companies as CompanyLike[];
  const pick = (company?: CompanyLike) =>
    (isDark ? company?.neutral_image_url : company?.image_url) || undefined;

  const company = list.find((c) => c.company_id === companyId);
  if (company) return pick(company);

  return pick(list.find((c) => c.alias?.toLowerCase() === "alpac"));
};

export function usePayrollCompanyLogo(
  companies: unknown,
  companyId: string | null | undefined,
) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    if (!Array.isArray(companies) || !companyId) return;
    const company = (companies as CompanyLike[]).find(
      (c) => c.company_id === companyId,
    );
    if (company) {
      useCompanyStore.setState({
        urlImage: company.image_url ?? "",
        neutralUrlImage: company.neutral_image_url ?? "",
      });
    }
  }, [companies, companyId]);

  return useMemo(
    () => resolveCompanyLogo(companies, companyId, isDark),
    [companies, companyId, isDark],
  );
}
