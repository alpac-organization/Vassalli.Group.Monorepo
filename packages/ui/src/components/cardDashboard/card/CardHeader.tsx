import { CardProps } from "./Card";

export function CardHeader({ className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`relative flex justify-center items-center h-34 bg-slate-100 border-b border-ui-border dark:bg-[#3a3e47] overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
