import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { ChartLineIcon, FileSignatureIcon, TagsIcon, UsersIcon } from "lucide-react";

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

   const servicesSection: SidebarLink = {
      id: "services",
      label: "Gestión de servicios",
      path: "services",
      icon: TagsIcon,
      allowsRubRoutes: true
   }

   const contractManagementSection: SidebarLink = {
      id: "contracts",
      label: "Gestión de contratos",
      path: "contracts",
      icon: FileSignatureIcon,
      allowsRubRoutes: true
   }

   return {
      quoteAnalisysSection,
      customerManagementSection,
      servicesSection,
      contractManagementSection,
   }
}
