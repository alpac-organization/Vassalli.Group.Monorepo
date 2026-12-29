import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

const SCROLL_CLASS =
  "overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-transparent";

interface CollaboratorMultiSelectProps {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (ids: string[]) => void;
  onLoad: () => void;
  isLoading?: boolean;
  label?: string;
  placeholder?: string;
}

export function CollaboratorMultiSelect({
  options,
  value,
  onChange,
  onLoad,
  isLoading = false,
  label,
  placeholder = "Seleccionar colaboradores",
}: CollaboratorMultiSelectProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = search
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  useEffect(() => {
    if (!open) {
      setSearch("");
      return;
    }
    const update = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r) return;
      setPos({ top: r.bottom + 4, left: r.left, width: r.width });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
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

  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((x) => x !== id));
    else onChange([...value, id]);
  };

  const triggerLabel =
    value.length === 0
      ? placeholder
      : value.length <= 2
        ? options
            .filter((o) => value.includes(o.value))
            .map((o) => o.label)
            .join(", ")
        : `${value.length} seleccionados`;

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 self-start">
      {label && (
        <label className="text-[13px] font-medium ml-0.5 text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full min-w-0 h-11 px-3 rounded-md transition-colors text-[13px] outline-none cursor-pointer bg-[#272b34] border border-slate-600 text-white hover:border-slate-500 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60"
      >
        <span className={`truncate min-w-0 ${value.length === 0 ? "text-slate-400" : ""}`}>
          {triggerLabel}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 ml-2 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            style={{ position: "fixed", top: pos.top, left: pos.left, width: pos.width, zIndex: 10000 }}
            className="rounded-xl overflow-hidden border border-slate-600 bg-[#272b34] shadow-lg"
          >
            <div className="flex items-center gap-2 px-2 py-1.5 border-b border-slate-600">
              <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar colaborador"
                className="bg-transparent outline-none w-full text-[13px] text-white placeholder:text-slate-400"
              />
            </div>
            <ul
              className={`m-0! p-1 ${SCROLL_CLASS}`}
              style={{ maxHeight: 200 }}
              aria-label="Colaboradores disponibles"
            >
              {isLoading ? (
                <li className="px-3 py-2 text-xs text-slate-400">Cargando...</li>
              ) : filtered.length === 0 ? (
                <li className="px-3 py-2 text-xs text-slate-400">Sin resultados.</li>
              ) : (
                filtered.map((o) => {
                  const checked = value.includes(o.value);
                  return (
                    <li key={o.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={checked}
                        onClick={() => toggle(o.value)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-xs min-h-[40px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60 ${
                          checked
                            ? "bg-alpac-primary-500/15 text-white font-medium"
                            : "text-slate-200 hover:bg-slate-700/80"
                        }`}
                      >
                        <span className="truncate">{o.label}</span>
                        {checked && (
                          <Check className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
            <div className="flex items-center justify-between gap-2 border-t border-slate-600 px-2 py-1.5">
              <span className="text-[11px] text-slate-400">
                {value.length > 0 ? `${value.length} seleccionado(s)` : "Ninguno seleccionado"}
              </span>
              <button
                type="button"
                disabled={value.length === 0}
                onClick={() => {
                  onLoad();
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="rounded-md bg-alpac-primary-500 px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Cargar
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}