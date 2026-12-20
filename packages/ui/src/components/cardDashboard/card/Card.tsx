import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Card({ className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`flex flex-col rounded-lg overflow-hidden bg-white text-slate-900 border border-ui-border hover:border-ui-border-hover shadow-xs dark:bg-[#272b34] dark:text-white dark:shadow-none transition-colors duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
