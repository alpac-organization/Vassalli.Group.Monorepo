import { SupplyRequests } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/supply-requests/supply-requests";

import type { RouteObject } from "react-router-dom";

export const AgencyCorintoRouter: RouteObject[] = [
  {
    path: "supply-requests",
    element: <SupplyRequests />,
  },
];
