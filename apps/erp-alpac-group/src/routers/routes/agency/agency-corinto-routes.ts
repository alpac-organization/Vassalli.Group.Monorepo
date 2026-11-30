import type { SidebarLink } from "@app/shared/layouts/dashboard-layout/components/Sidebar/types/sidebar.types";
import { InboxIcon } from "lucide-react";

export const getAgencyCorintoRoutes = () => {
  const supplyRequestsSection: SidebarLink = {
    id: "supply-requests",
    label: "Solicitudes de Materiales",
    path: "supply-requests",
    icon: InboxIcon,
  };

  return {
    supplyRequestsSection,
  };
};
