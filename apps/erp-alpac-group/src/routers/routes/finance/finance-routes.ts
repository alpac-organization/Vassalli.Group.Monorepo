import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { ChartLineIcon, UsersIcon } from "lucide-react";

export const getFinanceRoutes = () => {

   const quoteAnalisysSection: SidebarLink = {
      id: "analisys",
      label: "Análisis comparativo",
      path: "analisys",
      icon: ChartLineIcon,
      allowsRubRoutes: true
   }

   const customerManagementSection: SidebarLink = {
      id: "customers",
      label: "Gestión de clientes",
      path: "customers",
      icon: UsersIcon,
      allowsRubRoutes: true
   }

   return {
      quoteAnalisysSection,
      customerManagementSection,
   }
}
