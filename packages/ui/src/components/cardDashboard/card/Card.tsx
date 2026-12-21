import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Card({ className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`flex flex-col rounded-lg overflow-hidden bg-white text-neutral-950 border border-ui-border hover:border-ui-border-hover shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] dark:bg-[#272b34] dark:text-white dark:shadow-none transition-all duration-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
