import { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "@alpac/design-system";
import { PayrollHistoryCard } from "@app/modules/payroll/ui/pages/periods-payroll/components/payroll-history-card/payroll-history-card";
import { Loader } from "@app/shared/components/loaders/loader";
import { AlertCircle, Milestone } from "lucide-react";
import type { VirtualPayrollListProps } from "@app/modules/payroll/ui/pages/periods-payroll/components/virtual-payroll-list/types/virtual-payroll-list.types";
import {
  DESKTOP_SCROLL_CLASS,
  PayrollPeriodsDesktopScrollStyles,
} from "@app/modules/payroll/ui/pages/periods-payroll/components/virtual-payroll-list/utils/virtual-payroll-list.styles";
import { useNavigate, useParams } from "react-router-dom";

function PayrollListFooter({
  hasNextPage,
  isFetchingNextPage,
  isLoadMoreError,
  itemsLength,
  fetchNextPage,
}: Pick<
  VirtualPayrollListProps,
  "hasNextPage" | "isFetchingNextPage" | "fetchNextPage"
> & {
  isLoadMoreError: boolean;
  itemsLength: number;
}) {
  return (
    <div className="flex w-full flex-col items-center py-2 sm:py-4">
      {hasNextPage && !isFetchingNextPage && !isLoadMoreError && (
        <Button
          type="button"
          label="Cargar más registros"
          onClick={() => fetchNextPage()}
          className="min-h-[40px]! px-4! text-[14px]! leading-snug! font-normal! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
        />
      )}

      {isFetchingNextPage && (
        <div className="flex w-full items-center justify-center py-4">
          <Loader title="Cargando más periodos..." />
        </div>
      )}

      {isLoadMoreError && (
        <div className="mt-2 flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:mt-4 sm:rounded-xl sm:p-6 dark:border-red-800 dark:bg-red-900/10">
          <div className="flex flex-wrap items-center justify-center gap-2 p-2 text-center text-sm font-medium text-red-600 sm:text-base dark:text-red-400">
            <AlertCircle size={18} className="shrink-0 sm:h-5 sm:w-5" />
            <span>
              Ha ocurrido un Error al cargar más periodos de nómina, inténtelo
              nuevamente.
            </span>
          </div>
          <Button
            type="button"
            label="Reintentar"
            onClick={() => fetchNextPage()}
            className="h-8 bg-red-400 text-white hover:bg-red-700 dark:bg-red-500/60 dark:hover:bg-red-600/40"
          />
        </div>
      )}

      {!hasNextPage && itemsLength > 0 && !isFetchingNextPage && (
        <div className="flex w-full justify-center px-2 py-3 sm:px-4 sm:py-5">
          <div className="flex w-full max-w-2xl flex-col items-center justify-center rounded-lg border border-red-200 bg-red-500 p-3 sm:rounded-xl sm:p-6 dark:border-red-800 dark:bg-red-900/10">
            <div className="flex flex-wrap items-center justify-center gap-2 text-center text-xs font-medium text-red-600 sm:text-sm dark:text-red-400">
              <Milestone size={16} className="shrink-0 sm:h-5 sm:w-5" />
              <span>Has llegado al final del historial de periodos.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function VirtualPayrollList({
  items,
  itemHeight,
  hasNextPage,
  isFetchingNextPage,
  isError,
  fetchNextPage,
  className = "",
  isMobileLayout = false,
  selectedBranch,
  selectedPayrollType,
}: VirtualPayrollListProps) {
  const navigate = useNavigate();
  const isInitialFetchError = isError && items.length === 0;
  const isLoadMoreError = isError && items.length > 0;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(800);

  useEffect(() => {
    if (isMobileLayout || !containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isMobileLayout]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const overscan = 3;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.floor((scrollTop + containerHeight) / itemHeight) + overscan,
  );

  const visibleItems = useMemo(() => {
    const result = [];
    for (let i = startIndex; i <= endIndex; i++) {
      if (items[i]) {
        result.push({
          item: items[i],
          index: i,
        });
      }
    }
    return result;
  }, [items, startIndex, endIndex]);

  const totalListHeight = items.length * itemHeight;

  if (isInitialFetchError) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center px-3 py-4 sm:px-4 ${className}`}
      >
        <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-500 p-4 sm:rounded-xl sm:p-6 dark:border-red-800 dark:bg-red-900/10">
          <div className="flex flex-wrap items-center justify-center gap-2 py-2 text-center text-sm font-medium text-red-600 sm:py-12 sm:text-base dark:text-red-400">
            <AlertCircle size={18} className="shrink-0 sm:h-5 sm:w-5" />
            <span>
              Ha ocurrido un Error al cargar el historial inicial. Intente
              nuevamente mas tarde.
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (isMobileLayout) {
    return (
      <div className={`flex w-full flex-col gap-3 ${className}`}>
        {items.map((item) => (
          <PayrollHistoryCard
            key={item.payroll_id}
            period={item}
            onViewDetails={() => {
              const currentPath = window.location.pathname.replace(/\/$/, "");
              const query = new URLSearchParams({
                branch_id: String(selectedBranch ?? ""),
                type: String(selectedPayrollType ?? ""),
              }).toString();
              navigate(`${currentPath}/${item.payroll_id}?${query}`, {
                state: {
                  branch_id: selectedBranch,
                  type: selectedPayrollType,
                },
              });
            }}
          />
        ))}
        <PayrollListFooter
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isLoadMoreError={isLoadMoreError}
          itemsLength={items.length}
          fetchNextPage={fetchNextPage}
        />
      </div>
    );
  }

  return (
    <>
      <PayrollPeriodsDesktopScrollStyles />
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className={`${DESKTOP_SCROLL_CLASS} relative overflow-y-auto overflow-x-hidden overscroll-contain px-1 sm:px-2 ${className}`}
        style={{ contain: "strict" }}
      >
        <div
          style={{
            height: totalListHeight,
            position: "relative",
            width: "100%",
          }}
        >
          {visibleItems.map(({ item, index }) => (
            <PayrollHistoryCard
              key={item.payroll_id}
              period={item}
              onViewDetails={() => {
                const currentPath = window.location.pathname.replace(/\/$/, "");
                const query = new URLSearchParams({
                  branch_id: String(selectedBranch ?? ""),
                  type: String(selectedPayrollType ?? ""),
                }).toString();
                navigate(`${currentPath}/${item.payroll_id}?${query}`, {
                  state: {
                    branch_id: selectedBranch,
                    type: selectedPayrollType,
                  },
                });
              }}
              style={{
                height: itemHeight,
                transform: `translateY(${index * itemHeight}px)`,
              }}
            />
          ))}
        </div>

        <PayrollListFooter
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isLoadMoreError={isLoadMoreError}
          itemsLength={items.length}
          fetchNextPage={fetchNextPage}
        />
      </div>
    </>
  );
}
