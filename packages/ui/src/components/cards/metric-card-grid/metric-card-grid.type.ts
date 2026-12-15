import type { MetricCardProps } from "../metric-card/metric-card.type";

export type MetricCardGridColumns = 1 | 2 | 3 | 4;

export interface MetricCardGridItem extends Omit<MetricCardProps, "size"> {
   key?: string;
}

export interface MetricCardGridProps {
   items: MetricCardGridItem[];
   columns?: MetricCardGridColumns;
   size?: MetricCardProps["size"];
   className?: string;
}
