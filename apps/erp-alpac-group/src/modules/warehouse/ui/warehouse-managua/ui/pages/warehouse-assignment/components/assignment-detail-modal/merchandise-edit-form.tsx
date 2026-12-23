import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, Dropdown, InputText, Textarea } from "@alpac/design-system";
import { warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { AssignmentMerchandiseDetailsDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";

type Crew = { name: string; identification_number: string };
type Machine = { type: string; supplier: string; chasis: string };
type Tab = "cargo" | "resources" | "notes";

export type MerchandiseChanges = {
  merchandise_id?: string | null;
  merchandise_presentation_id?: string | null;
  merchandise_type?: number | null;
  quantity?: number | null;
  weight?: number | null;
  package_count?: number | null;
  merchandise_description?: string | null;
  observations?: string | null;
  warehouse_id?: string | null;
  equipment_id?: string | null;
  collaborators?: {
    assignment_collaborator_id?: string;
    collaborator_id: string;
    role: number | string;
    is_deleted: boolean;
  }[];
  has_outsourced_crew?: boolean;
  has_outsourced_machinery?: boolean;
  outsourced_crews?: { name?: string | null; identification_number?: string | null }[];
  outsourced_machineries?: { type?: number | null; supplier?: string | null; chasis?: string | null }[];
  is_deleted?: boolean;
};

const MACHINE_TYPES = [
  "Montacargas", "Cargadora frontal", "Camión", "Camioneta", "Transportador",
  "Desbrozadora", "Generador", "Hidrolavadora", "Sopladora", "Motobomba",
].map((label, i) => ({ value: String(i + 1), label }));

const inputClass =
  "w-full! rounded-md! text-[13px]! text-slate-800 dark:text-white! dark:bg-[#272b34]! dark:border-slate-600!";

function readOutsourced(raw?: string | null): { crews: Crew[]; machines: Machine[] } {
  try {
    const res = (raw ? JSON.parse(raw) : null)?.outsourced_resource?.[0] ?? {};
    return {
      crews: (res.outsourced_crews ?? []).map((c: any) => ({
        name: c.name ?? "",
        identification_number: c.identification_number ?? "",
      })),
      machines: (res.outsourced_machineries ?? []).map((m: any) => ({
        type: m.type != null ? String(m.type) : "1",
        supplier: m.supplier ?? "",
        chasis: m.chasis ?? "",
      })),
    };
  } catch {
    return { crews: [], machines: [] };
  }
}

function toDraft(item: AssignmentMerchandiseDetailsDto) {
  const out = readOutsourced(item.additional_data_assignment_merchandise);
  return {
    merchandiseId: item.merchandise_id || "",
    presentationId: item.merchandise_presentation_id || "",
    type: item.merchandise_type != null ? String(item.merchandise_type) : "1",
    quantity: item.quantity != null ? String(item.quantity) : "",
    weight: item.weight != null ? String(item.weight) : "",
    packages: item.package_count != null ? String(item.package_count) : "",
    warehouseId: item.warehouse?.warehouse_id || "",
    equipmentId: item.equipment?.equipment_id || "",
    description: item.merchandise_description || "",
    observations: item.observations || "",
    removed: [] as string[],
    hasCrew: Boolean(item.has_outsourced_crew) || out.crews.length > 0,
    crews: out.crews,
    hasMachine: Boolean(item.has_outsourced_machinery) || out.machines.length > 0,
    machines: out.machines,
  };
}

export function MerchandiseEditForm({
  item,
  warehouses,
  equipments,
  isSaving,
  onSave,
  onCancel,
  onDirtyChange,
}: {
  item: AssignmentMerchandiseDetailsDto;
  warehouses: any[];
  equipments: any[];
  isSaving: boolean;
  onSave: (changes: MerchandiseChanges) => Promise<void>;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [initial] = useState(() => toDraft(item));
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState<Tab>("cargo");
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof initial>) => setDraft((d) => ({ ...d, ...patch }));
  const isDirty = JSON.stringify(draft) !== JSON.stringify(initial);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const { companyId, moduleCode } = useUserStore();
  const base = `/companies/${companyId}/modules/${moduleCode}/merchandises`;
  const { data: merchandises = [] } = useQuery<any[]>({
    queryKey: ["warehouse-merchandises", companyId, moduleCode],
    queryFn: () => warehouseHttpHandler.get<any[]>(base),
    enabled: Boolean(companyId && moduleCode),
    staleTime: 300000,
  });
  const { data: presentations = [] } = useQuery<any[]>({
    queryKey: ["warehouse-presentations", companyId, moduleCode, draft.merchandiseId],
    queryFn: () => warehouseHttpHandler.get<any[]>(`${base}/${draft.merchandiseId}/presentations`),
    enabled: Boolean(companyId && moduleCode && draft.merchandiseId),
    staleTime: 300000,
  });

  const collaborators = item.collaborators as any[];
  const activeCollaborators = collaborators.filter(
    (c) => !draft.removed.includes(c.collaborator_id),
  );

  const save = async (isDeleted: boolean) => {
    if (isDeleted && !window.confirm("¿Eliminar esta mercadería de la asignación?")) return;
    if (!isDeleted) {
      const invalid = [draft.quantity, draft.weight, draft.packages].some(
        (v) => v !== "" && !(Number(v) >= 0),
      );
      if (!draft.merchandiseId || invalid) {
        setTab("cargo");
        setError("Selecciona la mercadería y usa números válidos.");
        return;
      }
    }
    setError("");
    const num = (v: string) => (v === "" ? null : Number(v));
    await onSave({
      merchandise_id: draft.merchandiseId || null,
      merchandise_presentation_id: draft.presentationId || null,
      merchandise_type: num(draft.type),
      quantity: num(draft.quantity),
      weight: num(draft.weight),
      package_count: num(draft.packages),
      merchandise_description: draft.description.trim() || null,
      observations: draft.observations.trim() || null,
      warehouse_id: draft.warehouseId || null,
      equipment_id: draft.equipmentId || null,
      collaborators: draft.removed.length
        ? collaborators.map((c) => ({
            assignment_collaborator_id: c.assignment_collaborator_id,
            collaborator_id: c.collaborator_id,
            role: c.role,
            is_deleted: draft.removed.includes(c.collaborator_id),
          }))
        : undefined,
      has_outsourced_crew: draft.hasCrew,
      has_outsourced_machinery: draft.hasMachine,
      outsourced_crews: draft.hasCrew ? draft.crews : [],
      outsourced_machineries: draft.hasMachine
        ? draft.machines.map((m) => ({ ...m, type: Number(m.type) }))
        : [],
      is_deleted: isDeleted,
    });
  };

  const setCrew = (i: number, patch: Partial<Crew>) =>
    set({ crews: draft.crews.map((c, x) => (x === i ? { ...c, ...patch } : c)) });
  const setMachine = (i: number, patch: Partial<Machine>) =>
    set({ machines: draft.machines.map((m, x) => (x === i ? { ...m, ...patch } : m)) });
  const text = (v: unknown) => (v != null ? String(v) : "");

  const tabs: [Tab, string][] = [
    ["cargo", "Carga"],
    ["resources", `Recursos · ${activeCollaborators.length}`],
    ["notes", "Notas"],
  ];
  const check = (label: string, checked: boolean, onChange: (v: boolean) => void): ReactNode => (
    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
  const linkClass = "w-fit text-xs font-semibold text-blue-600 dark:text-blue-300";
  const removeClass = "rounded-md px-2 text-red-500 hover:bg-red-500/10";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              tab === id
                ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "cargo" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <Dropdown label="Mercadería" appearance="dark" placeholder="Seleccionar" className={inputClass}
              options={merchandises.map((m) => ({ value: m.merchandise_id, label: m.name }))}
              value={draft.merchandiseId || undefined}
              onChange={(v) => set({ merchandiseId: text(v), presentationId: "" })} />
          </div>
          <div className="sm:col-span-2">
            <Dropdown label="Presentación" appearance="dark" placeholder="Sin presentación" className={inputClass}
              options={[
                { value: "", label: "Sin presentación" },
                ...presentations.map((p) => ({ value: p.merchandise_presentation_id, label: p.name })),
              ]}
              value={draft.presentationId || undefined}
              onChange={(v) => set({ presentationId: text(v) })} />
          </div>
          <div className="sm:col-span-2">
            <Dropdown label="Tipo" appearance="dark" className={inputClass}
              options={[{ value: "1", label: "Bulk" }, { value: "2", label: "Armed" }]}
              value={draft.type}
              onChange={(v) => set({ type: text(v) })} />
          </div>
          <div className="sm:col-span-2">
            <InputText label="Cantidad" value={draft.quantity} className={inputClass}
              onChange={(e) => set({ quantity: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <InputText label="Peso (kg)" value={draft.weight} className={inputClass}
              onChange={(e) => set({ weight: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <InputText label="Bultos" value={draft.packages} className={inputClass}
              onChange={(e) => set({ packages: e.target.value })} />
          </div>
        </div>
      )}

      {tab === "resources" && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Dropdown label="Bodega" appearance="dark" placeholder="Sin bodega" className={inputClass}
              options={[
                { value: "", label: "Sin bodega" },
                ...warehouses.map((w) => ({ value: w.warehouse_id, label: w.code || w.warehouse_id })),
              ]}
              value={draft.warehouseId || undefined}
              onChange={(v) => set({ warehouseId: text(v) })} />
            <Dropdown label="Equipo" appearance="dark" placeholder="Sin equipo" className={inputClass}
              options={[
                { value: "", label: "Sin equipo" },
                ...equipments.map((e) => ({
                  value: e.equipment_id,
                  label: e.code || e.license_plate || e.equipment_id,
                })),
              ]}
              value={draft.equipmentId || undefined}
              onChange={(v) => set({ equipmentId: text(v) })} />
          </div>

          {activeCollaborators.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeCollaborators.map((c) => (
                <span key={c.collaborator_id}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-700 dark:border-slate-600 dark:text-slate-200">
                  {c.full_name || c.collaborator_code || "—"} · Rol {c.role}
                  <button type="button" aria-label="Quitar colaborador"
                    onClick={() => set({ removed: [...draft.removed, c.collaborator_id] })}>✕</button>
                </span>
              ))}
            </div>
          )}

          {check("Cuadrilla tercerizada", draft.hasCrew, (v) =>
            set({
              hasCrew: v,
              crews: v && !draft.crews.length ? [{ name: "", identification_number: "" }] : draft.crews,
            }),
          )}
          {draft.hasCrew && (
            <>
              {draft.crews.map((c, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <InputText placeholder="Nombre" value={c.name} className={inputClass}
                    onChange={(e) => setCrew(i, { name: e.target.value })} />
                  <InputText placeholder="Identificación" value={c.identification_number} className={inputClass}
                    onChange={(e) => setCrew(i, { identification_number: e.target.value })} />
                  <button type="button" aria-label="Quitar cuadrilla" className={removeClass}
                    onClick={() => set({ crews: draft.crews.filter((_, x) => x !== i) })}>✕</button>
                </div>
              ))}
              <button type="button" className={linkClass}
                onClick={() => set({ crews: [...draft.crews, { name: "", identification_number: "" }] })}>
                + Agregar cuadrilla
              </button>
            </>
          )}

          {check("Maquinaria tercerizada", draft.hasMachine, (v) =>
            set({
              hasMachine: v,
              machines: v && !draft.machines.length ? [{ type: "1", supplier: "", chasis: "" }] : draft.machines,
            }),
          )}
          {draft.hasMachine && (
            <>
              {draft.machines.map((m, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  <Dropdown appearance="dark" options={MACHINE_TYPES} value={m.type} className={inputClass}
                    onChange={(v) => setMachine(i, { type: text(v) || "1" })} />
                  <InputText placeholder="Proveedor" value={m.supplier} className={inputClass}
                    onChange={(e) => setMachine(i, { supplier: e.target.value })} />
                  <InputText placeholder="Chasis" value={m.chasis} className={inputClass}
                    onChange={(e) => setMachine(i, { chasis: e.target.value })} />
                  <button type="button" aria-label="Quitar maquinaria" className={removeClass}
                    onClick={() => set({ machines: draft.machines.filter((_, x) => x !== i) })}>✕</button>
                </div>
              ))}
              <button type="button" className={linkClass}
                onClick={() => set({ machines: [...draft.machines, { type: "1", supplier: "", chasis: "" }] })}>
                + Agregar maquinaria
              </button>
            </>
          )}
        </div>
      )}

      {tab === "notes" && (
        <div className="flex flex-col gap-3">
          <InputText label="Descripción" value={draft.description} className={inputClass}
            onChange={(e) => set({ description: e.target.value })} />
          <Textarea label="Observaciones" value={draft.observations} className={inputClass}
            onChange={(e) => set({ observations: e.target.value })} />
        </div>
      )}

      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-(--tab-border) bg-(--tab-bg) py-2">
        <Button type="button" size="small" label="Eliminar" disabled={isSaving}
          onClick={() => void save(true)} className="text-[12px]! rounded-md! bg-red-500 text-white!" />
        <span className="ml-auto text-xs text-amber-600 dark:text-amber-300">
          {isDirty ? "Cambios sin guardar" : ""}
        </span>
        <Button type="button" size="small" label="Cancelar" disabled={isSaving}
          onClick={onCancel} className="text-[12px]! rounded-md! bg-slate-500 text-white!" />
        <Button type="button" size="small" label={isSaving ? "Guardando..." : "Guardar"}
          disabled={isSaving || !isDirty} onClick={() => void save(false)}
          className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!" />
      </div>
    </div>
  );
}