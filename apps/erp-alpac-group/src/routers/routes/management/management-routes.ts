import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { ClipboardCheckIcon, NotebookIcon } from "lucide-react";

export const getManagementRoutes = () => {

   const analyzedQuoteSection: SidebarLink = {
      id: "analyzed-quotes",
      label: "Cotizaciones Analizadas",
      path: "analyzed-quotes",
      icon: NotebookIcon
   };

   const inventoryAdjustmentsSection: SidebarLink = {
      id: "inventory-adjustments",
      label: "Ajustes de Inventario",
      path: "inventory-adjustments",
      icon: ClipboardCheckIcon
   };

   return {
      analyzedQuoteSection,
      inventoryAdjustmentsSection
   }
}