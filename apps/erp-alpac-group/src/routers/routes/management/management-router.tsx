import { AnalyzedQuotes } from "@app/modules/management/ui/pages/analyzed-quotes/analyzed-quotes";
import { InventoryAdjustmentsPage } from "@app/modules/management/ui/pages/inventory-adjustments/inventory-adjustments";
import type { RouteObject } from "react-router-dom";

export const ManagementRouter: RouteObject[] = [
   {
      path: "analyzed-quotes",
      element: <AnalyzedQuotes />,
   },
   {
      path: "inventory-adjustments",
      element: <InventoryAdjustmentsPage />,
   },
];
   