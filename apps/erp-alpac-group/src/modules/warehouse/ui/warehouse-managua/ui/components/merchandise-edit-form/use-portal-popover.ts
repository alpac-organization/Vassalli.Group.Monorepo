import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

export const PORTAL_SCROLL_CLASS =
  "overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-transparent";

type UsePortalPopoverOptions = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  menuRef?: RefObject<HTMLDivElement | null>;
  extraMenuRefs?: RefObject<HTMLDivElement | null>[];
  onPositionUpdate?: (rect: DOMRect) => void;
  onOpenFocus?: () => void;
  onClose?: () => void;
};

export function usePortalPopover({
  open,
  setOpen,
  menuRef,
  extraMenuRefs,
  onPositionUpdate,
  onOpenFocus,
  onClose,
}: UsePortalPopoverOptions) {
  const listId = useId();
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsRef = useRef({
    setOpen,
    menuRef,
    extraMenuRefs,
    onPositionUpdate,
    onOpenFocus,
    onClose,
  });

  useEffect(() => {
    optionsRef.current = {
      setOpen,
      menuRef,
      extraMenuRefs,
      onPositionUpdate,
      onOpenFocus,
      onClose,
    };
  });

  useEffect(() => {
    if (!open) {
      optionsRef.current.onClose?.();
      return;
    }

    const update = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r) return;
      setPos({ top: r.bottom + 4, left: r.left, width: r.width });
      optionsRef.current.onPositionUpdate?.(r);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    const t = window.setTimeout(() => {
      optionsRef.current.onOpenFocus?.();
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        optionsRef.current.setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (optionsRef.current.menuRef?.current?.contains(target)) return;
      if (
        optionsRef.current.extraMenuRefs?.some((ref) =>
          ref.current?.contains(target),
        )
      ) {
        return;
      }
      optionsRef.current.setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return { listId, pos, triggerRef };
}
