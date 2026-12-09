import type { TabItem } from "@alpac/design-system";

import { OperationalRequests } from "./../operational-requests/operational-requests";
import { CombustibleRequests } from "./../combustibles/combustible-requests";
import { Returns } from "@app/modules/Inventory/ui/pages/entry-output/components/returns/returns";

export const GetSectionViewsToSupplyRequests = function (): TabItem<string>[] {
  return [
    {
      id: "insumos",
      label: "Insumos",
      render: () => <OperationalRequests />,
    },
    {
      id: "combustibles",
      label: "Combustibles",
      render: () => <CombustibleRequests />,
    },
    {
      id: "returns",
      label: "Devoluciones",
      render: () => <Returns mode="requests" />,
    },
  ];
};