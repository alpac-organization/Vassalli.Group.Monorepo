import { InventoryControl } from "@app/modules/Inventory/ui/pages/inventory-control/inventory-control";
import { EntryOutput } from "@app/modules/Inventory/ui/pages/entry-output/entry-output";
import { Reports } from "@app/modules/Inventory/ui/pages/reports/reports";
import { PhysicalCountsPage } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-counts-page";
import { PhysicalCountDetailPage } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-detail-page";

import type { RouteObject } from "react-router-dom";

export const InventoryRouter: RouteObject[] = [
    {
        path: "inventory-control",
        element: <InventoryControl />,
    },
    {
        path: "entry-output",
        element: <EntryOutput />,
    },
    {
        path: "reports-management",
        element: <Reports />,
    },
    {
        path: "reports-management/physical-count",
        element: <PhysicalCountsPage />,
    },
    {
        path: "reports-management/physical-count/:physical_count_id",
        element: <PhysicalCountDetailPage />,
    }
];
