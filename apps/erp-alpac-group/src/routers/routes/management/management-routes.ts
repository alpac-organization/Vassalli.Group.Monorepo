import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { FileCheck2Icon, NotebookIcon } from "lucide-react";

export const getManagementRoutes = () => {

   const analyzedQuoteSection: SidebarLink = {
      id: "analyzed-quotes",
      label: "Cotizaciones Analizadas",
      path: "analyzed-quotes",
      icon: NotebookIcon
   };

   const contractAuthorizationSection: SidebarLink = {
      id: "contract-authorization",
      label: "Autorización de Contratos",
      path: "contract-authorization",
      icon: FileCheck2Icon
   };

   return {
      analyzedQuoteSection,
      contractAuthorizationSection
   }
}