import { AnalyzedQuotes } from "@app/modules/management/ui/pages/analyzed-quotes/analyzed-quotes";
import { ContractAuthorization } from "@app/modules/management/ui/pages/contract-authorization/contract-authorization";
import type { RouteObject } from "react-router-dom";

export const ManagementRouter: RouteObject[] = [
   {
      path: "analyzed-quotes",
      element: <AnalyzedQuotes />,
   },
   {
      path: "contract-authorization",
      element: <ContractAuthorization />,
   },
];
   