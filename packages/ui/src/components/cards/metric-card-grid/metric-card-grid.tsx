import { MetricCard } from "../metric-card/metric-card";
import type {
   MetricCardGridColumns,
   MetricCardGridProps,
} from "./metric-card-grid.type";

const GRID_COLUMNS_CLASS: Record<MetricCardGridColumns, string> = {
   1: "grid-cols-1",
   2: "grid-cols-1 sm:grid-cols-2",
   3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
   4: "grid-cols-2 lg:grid-cols-4",
};

export const MetricCardGrid = ({
   items,
   columns = 4,
   size = "compact",
   className = "",
}: MetricCardGridProps) => {
   return (
      <div className={`grid gap-3 ${GRID_COLUMNS_CLASS[columns]} ${className}`}>
         {items.map(({ key, ...cardProps }, index) => (
            <MetricCard
               key={key ?? `${cardProps.title}-${index}`}
               size={size}
               {...cardProps}
            />
         ))}
      </div>
   );
};
