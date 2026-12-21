import { CardProps } from "./Card";

export function CardHeader({ className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`relative flex justify-center items-center h-40 bg-neutral-50/80 border-b border-ui-border dark:border-[#4b5363] dark:bg-[#3a3e47] overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
