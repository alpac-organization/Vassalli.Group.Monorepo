import { QuoteAnalisys } from "@app/modules/finance/ui/pages/quote-analisys/quote-analisys";
import { QuoteAnalysisDetail } from "@app/modules/finance/ui/pages/quote-analisys/quote-analysis-detail";
import { CustomerManagement } from "@app/modules/finance/ui/pages/customer-management/customer-management";
import { ServicesManagement } from "@app/modules/finance/ui/pages/services-management/services-management";
import { ContractManagement } from "@app/modules/finance/ui/pages/contract-management/contract-management";
import type { RouteObject } from "react-router-dom";

export const FinanceRouter: RouteObject[] = [
   {
      path: "analisys",
      element: <QuoteAnalisys />,
   },
   {
      path: "analisys/:reviewId",
      element: <QuoteAnalysisDetail />,
   },
   {
      path: "customers",
      element: <CustomerManagement />,
   },
   {
      path: "services",
      element: <ServicesManagement />,
   },
   {
      path: "contracts",
      element: <ContractManagement />,
   },
];
