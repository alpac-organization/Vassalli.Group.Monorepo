import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

interface EquipmentItem {
  equipment_id: string;
  equipment_brand?: string;
  equipment_model?: string;
  equipment_code?: string;
  equipment_type_id?: string;
  equipment_type_name?: string;
}

interface EquipmentCascadeSelectProps {
  equipments: EquipmentItem[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  label?: string;
}

const SCROLL_CLASS =
  "overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-transparent";

export function EquipmentCascadeSelect({
  equipments,
  value,
  onChange,
  placeholder = "Sin equipo",
  label,
}: EquipmentCascadeSelectProps) {
  const listId = useId();
  const typeId = useId();
  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [narrow, setNarrow] = useState(false);
  const [typeHeight, setTypeHeight] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const types = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of equipments) {
      if (e.equipment_type_id && !map.has(e.equipment_type_id)) {
        map.set(e.equipment_type_id, e.equipment_type_name || e.equipment_type_id);
      }
    }
    return Array.from(map, ([id, name]) => ({ id, name }));
  }, [equipments]);

  const filtered = selectedType
    ? equipments.filter((e) => e.equipment_type_id === selectedType)
    : equipments;

  const labelOf = (e: EquipmentItem) =>
    ([e.equipment_brand, e.equipment_model].filter(Boolean).join(" | ") ||
      e.equipment_code ||
      e.equipment_id);

  const triggerLabel = value
    ? (() => {
        const e = equipments.find((x) => x.equipment_id === value);
        return e ? labelOf(e) : placeholder;
      })()
    : placeholder;

  const openPanel = () => {
    const cur = equipments.find((e) => e.equipment_id === value);
    const t = cur?.equipment_type_id || types[0]?.id || "";
    setSelectedType(t);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r) return;
      const vw = window.innerWidth;
      const typeWidth = r.width * 0.7;
      setNarrow(vw < 640 || r.left + typeWidth + 8 + r.width > vw);
      setPos({ top: r.bottom + 4, left: r.left, width: r.width });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !typeRef.current) return;
    setTypeHeight(typeRef.current.getBoundingClientRect().height);
  }, [open, selectedType, narrow]);

  useEffect(() => {
    if (!open) return;
    // Move focus into the type panel on open
    const t = window.setTimeout(() => {
      const first = typeRef.current?.querySelector<HTMLButtonElement>("button");
      first?.focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;
      if (typeRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const selectEquipment = (id: string) => {
    onChange(id);
    setOpen(false);
  };

  const typeWidth = pos.width * 0.7;

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 self-start">
      {label && (
        <label className="text-[14px] font-medium ml-0.5 text-slate-600">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openPanel())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) openPanel();
            window.setTimeout(() => {
              const first = typeRef.current?.querySelector<HTMLButtonElement>("button");
              first?.focus();
            }, 0);
          }
        }}
        className="flex items-center justify-between w-full min-w-0 h-11 sm:h-12 px-3 sm:px-4 rounded-[10px] transition-all duration-200 text-[14px] sm:text-[15px] outline-none cursor-pointer bg-[#272b34] border border-blue-200 hover:border-blue-300 w-full! rounded-md! text-[13px]! text-slate-800 dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60"
      >
        <span className={`truncate min-w-0 ${triggerLabel === placeholder ? "text-slate-400" : ""}`}>
          {triggerLabel}
        </span>
        <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 ml-2 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open &&
        createPortal(
          <>
            <div
              ref={typeRef}
              id={typeId}
              role="listbox"
              aria-label="Tipo de equipo"
              tabIndex={-1}
              onKeyDown={(e) => {
                const btns = Array.from(typeRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
                const idx = btns.indexOf(document.activeElement as HTMLButtonElement);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  btns[Math.min(btns.length - 1, idx + 1)]?.focus();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  btns[Math.max(0, idx - 1)]?.focus();
                } else if (e.key === "Enter" || e.key === " ") {
                  // selection handled by button onClick; ensure type selected on Enter
                }
              }}
              style={{
                position: "fixed",
                top: pos.top,
                left: pos.left,
                width: narrow ? pos.width : typeWidth,
              }}
              className={`z-[10000] max-h-[240px] rounded-[12px] border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-[#272b34] ${SCROLL_CLASS}`}
            >
              {types.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={selectedType === t.id}
                  onClick={() => setSelectedType(t.id)}
                  className={`block w-full rounded-[8px] px-2 py-1.5 text-left text-xs min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60 ${
                    selectedType === t.id
                      ? "bg-alpac-primary-500/15 text-alpac-primary-700 dark:text-alpac-primary-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {t.name}
                </button>
              ))}
              {types.length === 0 && (
                <span className="block px-2 py-1.5 text-xs text-slate-400">Sin tipos</span>
              )}
            </div>
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Lista de equipos"
              tabIndex={-1}
              onKeyDown={(e) => {
                const btns = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
                const idx = btns.indexOf(document.activeElement as HTMLButtonElement);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  btns[Math.min(btns.length - 1, idx + 1)]?.focus();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  btns[Math.max(0, idx - 1)]?.focus();
                } else if (e.key === "Tab") {
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
              style={
                narrow
                  ? { position: "fixed", top: pos.top + typeHeight + 4, left: pos.left, width: pos.width }
                  : { position: "fixed", top: pos.top, left: pos.left + typeWidth + 8, width: pos.width }
              }
              className={`z-[10000] max-h-[240px] rounded-[12px] border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-[#272b34] ${SCROLL_CLASS}`}
            >
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => selectEquipment("")}
                className={`block w-full rounded-[8px] px-2 py-1.5 text-left text-xs min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60 ${
                  value === "" ? "bg-alpac-primary-500/15 text-alpac-primary-700 dark:text-alpac-primary-300" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {placeholder}
              </button>
              {filtered.map((e) => (
                <button
                  key={e.equipment_id}
                  type="button"
                  role="option"
                  aria-selected={value === e.equipment_id}
                  onClick={() => selectEquipment(e.equipment_id)}
                  className={`block w-full rounded-[8px] px-2 py-1.5 text-left text-xs min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60 ${
                    value === e.equipment_id ? "bg-alpac-primary-500/15 text-alpac-primary-700 dark:text-alpac-primary-300" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {labelOf(e)}
                </button>
              ))}
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
