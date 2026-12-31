import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, X } from "lucide-react";
import { Button, Dropdown, InputText, Modal, Textarea } from "@alpac/design-system";
import { httpHandler, warehouseHttpHandler } from "@app/core/adapters/axiosAdapter";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { CollaboratorMultiSelect } from "./collaborator-multi-select";
import { EquipmentCascadeSelect } from "./equipment-cascade-select";
import type { AssignmentMerchandiseDetailsDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";

type Crew = { name: string; identification_number: string };
type Machine = { type: string; supplier: string; chasis: string };
type Tab = "cargo" | "resources" | "notes";

export type ApplyConfigCategories = {
  warehouse: boolean;
  equipment: boolean;
  collaborators: boolean;
};

export type ApplyConfigRequest = {
  categories: ApplyConfigCategories;
  targetIds: string[];
  source: {
    warehouseId: string;
    equipmentId: string;
    hasMachine: boolean;
    machines: Machine[];
    collaborators: DraftCollaborator[];
    hasCrew: boolean;
    crews: Crew[];
  };
};

type DraftCollaborator = {
  collaborator_id: string;
  assignment_collaborator_id?: string;
  full_name: string;
  collaborator_code?: string | null;
  role: string;
};

type CatalogCollaborator = {
  collaborator_id: string;
  full_name: string | null;
  collaborator_code?: string | null;
};

type CollaboratorsPage = {
  data: CatalogCollaborator[];
  total_records: number;
};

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

const ROLE_OPTIONS = [
  { value: "1", label: "Auxiliar" },
  { value: "2", label: "Montacargas" },
];

const ADD_MERCHANDISE_VALUE = "__add_merchandise__";
const ADD_PRESENTATION_VALUE = "__add_presentation__";

const MERCHANDISE_CATEGORY_OPTIONS = [
  { label: "Refrigerada", value: "1" },
  { label: "Perecedera", value: "2" },
  { label: "Peligrosa", value: "3" },
  { label: "Ordinaria", value: "4" },
  { label: "Química", value: "5" },
];

function getCatalogErrorMessage(err: unknown, fallback: string): string {
  const apiErr = err as Partial<ApiErrorResponse> | undefined;
  return (
    apiErr?.error?.description ||
    (err instanceof Error ? err.message : "") ||
    fallback
  );
}

function runWithViewTransition(update: () => void) {
  if (typeof document === "undefined") {
    update();
    return;
  }
  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => unknown;
  };
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof doc.startViewTransition !== "function" || reduceMotion) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}

function normalizeRole(role: unknown): string {
  if (role === 2 || role === "2") return "2";
  return String(role ?? "").toLowerCase().includes("forklift") ? "2" : "1";
}

function buildCollaboratorsPayload(
  current: DraftCollaborator[],
  initialList: DraftCollaborator[],
) {
  const unchanged =
    current.length === initialList.length &&
    current.every((c) => {
      const init = initialList.find((i) => i.collaborator_id === c.collaborator_id);
      return Boolean(init && init.role === c.role);
    });
  if (unchanged) return undefined;

  const currentIds = new Set(current.map((c) => c.collaborator_id));
  const kept = current.map((c) => ({
    ...(c.assignment_collaborator_id
      ? { assignment_collaborator_id: c.assignment_collaborator_id }
      : {}),
    collaborator_id: c.collaborator_id,
    role: Number(c.role) || 1,
    is_deleted: false,
  }));
  // El handler ignora role en la baja; se manda 1 para no sumar operadores de montacargas en el validador.
  const removed = initialList
    .filter((c) => !currentIds.has(c.collaborator_id))
    .map((c) => ({
      ...(c.assignment_collaborator_id
        ? { assignment_collaborator_id: c.assignment_collaborator_id }
        : {}),
      collaborator_id: c.collaborator_id,
      role: 1,
      is_deleted: true,
    }));

  return [...kept, ...removed];
}

const inputClass =
  "w-full! rounded-md! text-[13px]! text-slate-800 dark:text-white! dark:bg-[#272b34]! dark:border-slate-600!";

type CatalogMerchandise = {
  merchandise_id: string;
  name?: string | null;
};

type CatalogPresentation = {
  merchandise_presentation_id: string;
  name?: string | null;
};

function readOutsourced(raw?: string | null): { crews: Crew[]; machines: Machine[] } {
  try {
    const res = (raw ? JSON.parse(raw) : null)?.outsourced_resource?.[0] ?? {};
    return {
      crews: (res.outsourced_crews ?? []).map(
        (c: { name?: string | null; identification_number?: string | null }) => ({
          name: c.name ?? "",
          identification_number: c.identification_number ?? "",
        }),
      ),
      machines: (res.outsourced_machineries ?? []).map(
        (m: { type?: string | number | null; supplier?: string | null; chasis?: string | null }) => ({
          type: m.type != null ? String(m.type) : "1",
          supplier: m.supplier ?? "",
          chasis: m.chasis ?? "",
        }),
      ),
    };
  } catch {
    return { crews: [], machines: [] };
  }
}

function normalizeMerchandiseType(v: unknown) {
  const s = v == null ? "" : String(v).toLowerCase();
  if (s === "1" || s === "bulk") return "1";
  if (s === "2" || s === "armed") return "2";
  return "1";
}

function toDraft(item: AssignmentMerchandiseDetailsDto) {
  const out = readOutsourced(item.additional_data_assignment_merchandise);
  return {
    merchandiseId: item.merchandise_id || "",
    presentationId: item.merchandise_presentation_id || "",
    type: normalizeMerchandiseType(item.merchandise_type),
    quantity: item.quantity != null ? String(item.quantity) : "",
    weight: item.weight != null ? String(item.weight) : "",
    packages: item.package_count != null ? String(item.package_count) : "",
    warehouseId: item.warehouse?.warehouse_id || "",
    equipmentId: item.equipment?.equipment_id || "",
    description: item.merchandise_description || "",
    observations: item.observations || "",
    collaborators: (item.collaborators ?? []).map((c): DraftCollaborator => ({
      collaborator_id: c.collaborator_id,
      assignment_collaborator_id: c.assignment_collaborator_id || undefined,
      full_name: c.full_name || c.collaborator_code || c.collaborator_id,
      collaborator_code: c.collaborator_code ?? null,
      role: normalizeRole(c.role),
    })),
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
  otherMerchandises = [],
  isSaving,
  onSave,
  onCancel,
  onDirtyChange,
  onApplyConfig,
  canCreateCatalogItems = false,
}: {
  item: AssignmentMerchandiseDetailsDto;
  warehouses: Array<{ warehouse_id: string; code?: string | null }>;
  equipments: Array<{
    equipment_id: string;
    equipment_type_id?: string;
    equipment_type_name?: string;
  }>;
  otherMerchandises?: AssignmentMerchandiseDetailsDto[];
  isSaving: boolean;
  onSave: (changes: MerchandiseChanges) => Promise<void>;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
  onApplyConfig?: (request: ApplyConfigRequest) => Promise<void>;
  canCreateCatalogItems?: boolean;
}) {
  const [initial] = useState(() => toDraft(item));
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState<Tab>("cargo");
  const [error, setError] = useState("");
  const [pendingCollaborators, setPendingCollaborators] = useState<string[]>([]);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applyCategories, setApplyCategories] = useState<ApplyConfigCategories>({
    warehouse: false,
    equipment: false,
    collaborators: false,
  });
  const [applyTargets, setApplyTargets] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const errorId = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const showError = (message: string) => {
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  };
  const set = (patch: Partial<typeof initial>) => setDraft((d) => ({ ...d, ...patch }));
  const isDirty = JSON.stringify(draft) !== JSON.stringify(initial);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const { companyId, moduleCode, branchId } = useUserStore();
  const queryClient = useQueryClient();
  const base = `/companies/${companyId}/modules/${moduleCode}/merchandises`;
  const { data: merchandises = [], isFetching: isFetchingMerchandises } = useQuery<CatalogMerchandise[]>({
    queryKey: ["warehouse-merchandises", companyId, moduleCode],
    queryFn: () => warehouseHttpHandler.get<CatalogMerchandise[]>(base),
    enabled: Boolean(companyId && moduleCode),
    staleTime: 300000,
  });
  const { data: presentations = [], isFetching: isFetchingPresentations } = useQuery<CatalogPresentation[]>({
    queryKey: ["warehouse-presentations", companyId, moduleCode, draft.merchandiseId],
    queryFn: () => warehouseHttpHandler.get<CatalogPresentation[]>(`${base}/${draft.merchandiseId}/presentations`),
    enabled: Boolean(companyId && moduleCode && draft.merchandiseId),
    staleTime: 300000,
  });

  const [isCreateMerchandiseOpen, setIsCreateMerchandiseOpen] = useState(false);
  const [newMerchandiseName, setNewMerchandiseName] = useState("");
  const [newMerchandiseDescription, setNewMerchandiseDescription] = useState("");
  const [newMerchandiseCategory, setNewMerchandiseCategory] = useState("");
  const [isCreatingMerchandise, setIsCreatingMerchandise] = useState(false);
  const [createMerchandiseError, setCreateMerchandiseError] = useState("");

  const [isCreatePresentationOpen, setIsCreatePresentationOpen] = useState(false);
  const [newPresentationName, setNewPresentationName] = useState("");
  const [isCreatingPresentation, setIsCreatingPresentation] = useState(false);
  const [createPresentationError, setCreatePresentationError] = useState("");

  const closeCreateMerchandise = () => {
    if (isCreatingMerchandise) return;
    setIsCreateMerchandiseOpen(false);
    setNewMerchandiseName("");
    setNewMerchandiseDescription("");
    setNewMerchandiseCategory("");
    setCreateMerchandiseError("");
  };

  const closeCreatePresentation = () => {
    if (isCreatingPresentation) return;
    setIsCreatePresentationOpen(false);
    setNewPresentationName("");
    setCreatePresentationError("");
  };

  const handleCreateMerchandise = async () => {
    if (!companyId || !moduleCode) return;
    const trimmedName = newMerchandiseName.trim();
    if (!trimmedName) {
      setCreateMerchandiseError("El nombre de la mercadería es obligatorio.");
      return;
    }

    setIsCreatingMerchandise(true);
    setCreateMerchandiseError("");
    try {
      const result = await warehouseHttpHandler.post<{ merchandise_id: string }>(base, {
        name: trimmedName,
        description: newMerchandiseDescription.trim() || null,
        category: newMerchandiseCategory ? Number(newMerchandiseCategory) : null,
      });
      if (!result?.merchandise_id) {
        throw new Error("La mercadería se creó pero no se recibió su identificador.");
      }

      await queryClient.invalidateQueries({
        queryKey: ["warehouse-merchandises", companyId, moduleCode],
      });
      set({ merchandiseId: result.merchandise_id, presentationId: "" });
      setIsCreateMerchandiseOpen(false);
      setNewMerchandiseName("");
      setNewMerchandiseDescription("");
      setNewMerchandiseCategory("");
      setCreateMerchandiseError("");
    } catch (err) {
      setCreateMerchandiseError(
        getCatalogErrorMessage(err, "No se pudo crear la mercadería."),
      );
    } finally {
      setIsCreatingMerchandise(false);
    }
  };

  const handleCreatePresentation = async () => {
    if (!companyId || !moduleCode || !draft.merchandiseId) {
      setCreatePresentationError("Selecciona una mercadería antes de crear la presentación.");
      return;
    }
    const trimmedName = newPresentationName.trim();
    if (!trimmedName) {
      setCreatePresentationError("El nombre de la presentación es obligatorio.");
      return;
    }

    const merchandiseId = draft.merchandiseId;
    const presentationsUrl = `${base}/${merchandiseId}/presentations`;

    setIsCreatingPresentation(true);
    setCreatePresentationError("");
    try {
      const before = await warehouseHttpHandler.get<CatalogPresentation[]>(presentationsUrl);
      const previousIds = new Set(
        (Array.isArray(before) ? before : []).map((p) => String(p.merchandise_presentation_id)),
      );

      await warehouseHttpHandler.post(presentationsUrl, {
        presentations: [{ name: trimmedName }],
      });

      const fresh = await warehouseHttpHandler.get<CatalogPresentation[]>(presentationsUrl);
      const list = Array.isArray(fresh) ? fresh : [];
      queryClient.setQueryData(
        ["warehouse-presentations", companyId, moduleCode, merchandiseId],
        list,
      );

      const normalizedName = trimmedName.toLowerCase();
      const newPresentation =
        list.find(
          (p) =>
            p.merchandise_presentation_id &&
            !previousIds.has(String(p.merchandise_presentation_id)),
        ) ??
        [...list]
          .reverse()
          .find(
            (p) =>
              String(p.name ?? "").trim().toLowerCase() === normalizedName,
          );

      if (newPresentation?.merchandise_presentation_id) {
        set({ presentationId: String(newPresentation.merchandise_presentation_id) });
      }

      setIsCreatePresentationOpen(false);
      setNewPresentationName("");
      setCreatePresentationError("");
    } catch (err) {
      setCreatePresentationError(
        getCatalogErrorMessage(err, "No se pudo crear la presentación."),
      );
    } finally {
      setIsCreatingPresentation(false);
    }
  };

  // Colaboradores activos de la sucursal desde nómina (Manager API).
  const { data: catalogCollaborators = [], isLoading: isLoadingCollaborators } =
    useQuery<CatalogCollaborator[]>({
      queryKey: ["payroll-collaborators", companyId, moduleCode, branchId],
      queryFn: async () => {
        const url = `/companies/${companyId}/modules/${moduleCode}/collaborators`;
        const params = {
          ...(branchId ? { branch_id: branchId } : {}),
          status: 1,
          page_size: 100,
        };
        const first = await httpHandler.get<CollaboratorsPage>(url, {
          params: { ...params, page_number: 1 },
        });
        let all = first.data ?? [];
        const totalPages = Math.ceil((first.total_records ?? all.length) / 100);
        if (totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              httpHandler.get<CollaboratorsPage>(url, {
                params: { ...params, page_number: i + 2 },
              }),
            ),
          );
          all = [...all, ...rest.flatMap((r) => r.data ?? [])];
        }
        return all;
      },
      enabled: Boolean(companyId && moduleCode && tab === "resources"),
      staleTime: 300000,
    });

  const availableCollaboratorOptions = catalogCollaborators
    .filter((c) => !draft.collaborators.some((s) => s.collaborator_id === c.collaborator_id))
    .map((c) => ({
      value: c.collaborator_id,
      label: c.collaborator_code
        ? `${c.full_name ?? "Sin nombre"} (${c.collaborator_code})`
        : c.full_name ?? c.collaborator_id,
    }));

  const removeCollaborator = (id: string) =>
    runWithViewTransition(() => {
      set({ collaborators: draft.collaborators.filter((c) => c.collaborator_id !== id) });
    });

  const setCollaboratorRole = (id: string, role: string) => {
    if (role === "2" && draft.collaborators.some((c) => c.collaborator_id !== id && c.role === "2")) {
      showError("Solo se permite un operador de montacargas por mercadería.");
      return;
    }
    setError("");
    set({
      collaborators: draft.collaborators.map((c) =>
        c.collaborator_id === id ? { ...c, role } : c,
      ),
    });
  };

  const save = async (isDeleted: boolean) => {
    if (isDeleted && !window.confirm("¿Eliminar esta mercadería de la asignación?")) return;
    if (!isDeleted) {
      const invalid = [draft.quantity, draft.weight, draft.packages].some(
        (v) => v !== "" && !(Number(v) >= 0),
      );
      if (!draft.merchandiseId || invalid) {
        setTab("cargo");
        showError("Selecciona la mercadería y usa números válidos.");
        return;
      }
      if (draft.collaborators.filter((c) => c.role === "2").length > 1) {
        setTab("resources");
        showError("Solo se permite un operador de montacargas por mercadería.");
        return;
      }
      if (draft.collaborators.length > 0 && draft.hasCrew && draft.crews.length > 0) {
        setTab("resources");
        showError("No puedes combinar colaboradores propios y cuadrilla tercerizada. Quita uno de los dos.");
        return;
      }
      if (draft.equipmentId && draft.hasMachine && draft.machines.length > 0) {
        setTab("resources");
        showError("No puedes combinar equipo propio y maquinaria tercerizada. Quita uno de los dos.");
        return;
      }
    }
    setError("");
    const num = (v: string) => (v === "" ? null : Number(v));
    try {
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
        collaborators: buildCollaboratorsPayload(draft.collaborators, initial.collaborators),
        has_outsourced_crew: draft.hasCrew,
        has_outsourced_machinery: draft.hasMachine,
        outsourced_crews: draft.hasCrew ? draft.crews : [],
        outsourced_machineries: draft.hasMachine
          ? draft.machines.map((m) => ({ ...m, type: Number(m.type) }))
          : [],
        is_deleted: isDeleted,
      });
    } catch (err) {
      const apiErr = err as Partial<ApiErrorResponse> | undefined;
      showError(
        apiErr?.error?.description ||
        (err instanceof Error ? err.message : "") ||
        "No se pudieron guardar los cambios de la mercadería.",
      );
    }
  };

  const setCrew = (i: number, patch: Partial<Crew>) =>
    set({ crews: draft.crews.map((c, x) => (x === i ? { ...c, ...patch } : c)) });
  const setMachine = (i: number, patch: Partial<Machine>) =>
    set({ machines: draft.machines.map((m, x) => (x === i ? { ...m, ...patch } : m)) });
  const text = (v: unknown) => (v != null ? String(v) : "");

  const hasCrewRows = draft.hasCrew && draft.crews.length > 0;
  const hasMachineRows = draft.hasMachine && draft.machines.length > 0;

  const resourcesCount = Math.min(
    3,
    (draft.warehouseId ? 1 : 0) +
      (draft.equipmentId || hasMachineRows ? 1 : 0) +
      (draft.collaborators.length > 0 || hasCrewRows ? 1 : 0),
  );

  const tabs: [Tab, string][] = [
    ["cargo", "Carga"],
    ["resources", `Recursos · ${resourcesCount}`],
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

  const hasCollaborators = draft.collaborators.length > 0;

  const crewWarning =
    hasCrewRows && hasCollaborators
      ? "No se puede combinar cuadrilla tercerizada con colaboradores propios."
      : "";

  const machineConflicts = [
    hasCollaborators && "colaboradores propios",
    draft.equipmentId && "equipo propio",
  ].filter(Boolean) as string[];

  const machineWarning =
    hasMachineRows && machineConflicts.length > 0
      ? `No se puede combinar maquinaria tercerizada con ${machineConflicts.join(" ni con ")}.`
      : "";

  const warning = (message: string) =>
    message ? (
      <div role="status" className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs! text-amber-700 dark:text-amber-300">
        {message}
      </div>
    ) : null;

  const selectableMerchandises = otherMerchandises.filter(
    (m) => m.assignment_merchandise_id !== item.assignment_merchandise_id,
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${tab === id
              ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
              : "text-slate-500 dark:text-slate-400"
              }`}
          >
            {label}
          </button>
        ))}
        </div>
        {tab === "resources" && selectableMerchandises.length > 0 && onApplyConfig && (
          <button
            type="button"
            onClick={() => {
              setApplyError("");
              setApplyTargets([]);
              setApplyCategories({ warehouse: false, equipment: false, collaborators: false });
              setIsApplyOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-500/10 dark:text-blue-300"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Aplicar a otras
          </button>
        )}
        </div>

      {tab === "cargo" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <Dropdown label="Mercadería" appearance="dark" placeholder="Seleccionar" className={inputClass}
              isLoading={isFetchingMerchandises}
              options={[
                ...(canCreateCatalogItems
                  ? [{ value: ADD_MERCHANDISE_VALUE, label: "+ Agregar mercadería" }]
                  : []),
                ...merchandises.map((m) => ({ value: m.merchandise_id, label: m.name || m.merchandise_id })),
              ]}
              value={draft.merchandiseId || undefined}
              onChange={(v) => {
                const val = text(v);
                if (canCreateCatalogItems && val === ADD_MERCHANDISE_VALUE) {
                  setCreateMerchandiseError("");
                  setIsCreateMerchandiseOpen(true);
                  return;
                }
                set({ merchandiseId: val, presentationId: "" });
              }} />
          </div>
          <div className="sm:col-span-2">
            <Dropdown label="Presentación" appearance="dark" placeholder="Sin presentación" className={inputClass}
              isLoading={isFetchingPresentations}
              options={[
                ...(canCreateCatalogItems
                  ? [{ value: ADD_PRESENTATION_VALUE, label: "+ Agregar presentación" }]
                  : []),
                { value: "", label: "Sin presentación" },
                ...presentations.map((p) => ({
                  value: p.merchandise_presentation_id,
                  label: p.name || p.merchandise_presentation_id,
                })),
              ]}
              value={draft.presentationId || undefined}
              onChange={(v) => {
                const val = text(v);
                if (canCreateCatalogItems && val === ADD_PRESENTATION_VALUE) {
                  if (!draft.merchandiseId) {
                    setTab("cargo");
                    showError("Selecciona una mercadería antes de agregar una presentación.");
                    return;
                  }
                  setError("");
                  setCreatePresentationError("");
                  setIsCreatePresentationOpen(true);
                  return;
                }
                set({ presentationId: val });
              }} />
          </div>
          <div className="sm:col-span-2">
            <Dropdown label="Tipo de Descarga" appearance="dark" className={inputClass}
              options={[{ value: "1", label: "Granel" }, { value: "2", label: "Armado" }]}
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
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-[340px_minmax(0,1fr)]">
            <div className="flex flex-col gap-3">
              <Dropdown label="Bodega" appearance="dark" placeholder="Sin bodega" className={inputClass}
                options={[
                  { value: "", label: "Sin bodega" },
                  ...warehouses.map((w) => ({ value: w.warehouse_id, label: w.code || w.warehouse_id })),
                ]}
                value={draft.warehouseId || undefined}
                onChange={(v) => set({ warehouseId: text(v) })} />
              <EquipmentCascadeSelect
                equipments={equipments}
                value={draft.equipmentId}
                onChange={(v) => set({ equipmentId: v })}
                label="Equipo"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-3">
              <CollaboratorMultiSelect
                label="Colaborador"
                placeholder="Seleccionar colaboradores"
                isLoading={isLoadingCollaborators}
                options={availableCollaboratorOptions}
                value={pendingCollaborators}
                onChange={setPendingCollaborators}
                onLoad={() => {
                  runWithViewTransition(() => {
                    const existing = new Set(draft.collaborators.map((c) => c.collaborator_id));
                    const toAdd = pendingCollaborators
                      .filter((id) => !existing.has(id))
                      .map((id) => {
                        const found = catalogCollaborators.find((c) => c.collaborator_id === id);
                        return {
                          collaborator_id: id,
                          full_name: found?.full_name || found?.collaborator_code || id,
                          collaborator_code: found?.collaborator_code ?? null,
                          role: "1",
                        };
                      });
                    if (toAdd.length) set({ collaborators: [...draft.collaborators, ...toAdd] });
                    setPendingCollaborators([]);
                  });
                }}
              />

              <fieldset
                className="m-0 min-w-0 border-0 p-0"
                aria-describedby={error ? errorId : undefined}
              >
                <legend className="sr-only">
                  Colaboradores asignados ({draft.collaborators.length})
                </legend>
                {draft.collaborators.length === 0 ? (
                  <p className="py-1 text-xs text-slate-400">Sin colaboradores asignados</p>
                ) : (
                  <ul className="m-0! flex list-none flex-col gap-1.5 p-0">
                    {draft.collaborators.map((c) => {
                      const hasOtherForklift = draft.collaborators.some(
                        (x) => x.collaborator_id !== c.collaborator_id && x.role === "2",
                      );
                      const isNew = !initial.collaborators.some(
                        (i) => i.collaborator_id === c.collaborator_id,
                      );
                      return (
                        <li
                          key={c.collaborator_id}
                          style={
                            {
                              viewTransitionName: `collab-${c.collaborator_id.replace(/[^a-zA-Z0-9_-]/g, "")}`,
                            } as CSSProperties
                          }
                          className={`flex flex-nowrap items-center gap-2 rounded-md border-l-4 bg-slate-500/5 px-3 py-2 dark:bg-slate-700/25 ${
                            isNew
                              ? "border-l-emerald-500 dark:border-l-emerald-400"
                              : "border-l-transparent"
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
                              {c.full_name || "—"}
                            </span>
                            {c.collaborator_code && (
                              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                {c.collaborator_code}
                              </span>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <fieldset
                              className="m-0 min-w-0 shrink-0 border-0 p-0"
                              aria-invalid={
                                (error.includes("montacargas") || error.includes("cuadrilla tercerizada")) || undefined
                              }
                            >
                              <legend className="sr-only">Rol de {c.full_name || "colaborador"}</legend>
                              <div className="flex items-center rounded-md bg-slate-500/10 p-0.5 dark:bg-slate-800/60">
                                {ROLE_OPTIONS.map((o) => {
                                  const disabled = o.value === "2" && c.role !== "2" && hasOtherForklift;
                                  if (disabled) return null;
                                  return (
                                    <label
                                      key={o.value}
                                      className="relative -my-3.5 flex cursor-pointer items-center rounded-md px-2 py-4 text-[11px] font-medium has-disabled:cursor-not-allowed"
                                    >
                                      <input
                                        type="radio"
                                        name={`role-${c.collaborator_id}`}
                                        value={o.value}
                                        checked={c.role === o.value}
                                        disabled={disabled}
                                        onChange={() => setCollaboratorRole(c.collaborator_id, o.value)}
                                        className="peer sr-only"
                                      />
                                      <span className="rounded-[5px] px-1.5 py-0.5 text-slate-600 transition-colors peer-checked:bg-white peer-checked:font-semibold peer-checked:text-slate-900 peer-checked:shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-disabled:opacity-40 dark:text-slate-300 dark:peer-checked:bg-[#272b34] dark:peer-checked:text-white">
                                        {o.label}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </fieldset>

                            <button
                              type="button"
                              aria-label={`Quitar a ${c.full_name || "colaborador"}`}
                              className="-m-2 flex items-center justify-center rounded-md p-4 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                              onClick={() => removeCollaborator(c.collaborator_id)}
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </fieldset>
            </div>
          </div>




          {check("Cuadrilla tercerizada", draft.hasCrew, (v) =>
            set({
              hasCrew: v,
              crews: v && !draft.crews.length ? [{ name: "", identification_number: "" }] : draft.crews,
            }),
          )}
          {warning(crewWarning)}
          {draft.hasCrew && (
            <>
              {draft.crews.map((c, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <InputText placeholder="Nombre" value={c.name} className={inputClass}
                    onChange={(e) => setCrew(i, { name: e.target.value })} />
                  <InputText placeholder="Identificación" value={c.identification_number} className={inputClass}
                    onChange={(e) => setCrew(i, { identification_number: e.target.value })} />
                  <button type="button" aria-label="Quitar cuadrilla" className={removeClass}
                    onClick={() => {
                      const next = draft.crews.filter((_, x) => x !== i);
                      set({ crews: next, hasCrew: next.length > 0 ? draft.hasCrew : false });
                    }}>✕</button>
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
          {warning(machineWarning)}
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
                    onClick={() => {
                      const next = draft.machines.filter((_, x) => x !== i);
                      set({ machines: next, hasMachine: next.length > 0 ? draft.hasMachine : false });
                    }}>✕</button>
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

      {error && (
        <p
          id={errorId}
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="rounded text-xs text-red-500 focus-visible:outline-2 focus-visible:outline-red-500"
        >
          {error}
        </p>
      )}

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

      <Modal
        isOpen={isApplyOpen}
        onClose={() => { if (!isApplying) setIsApplyOpen(false); }}
        title="Aplicar configuración a otras mercaderías"
        size="lg"
      >
        <div className="flex flex-col gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Se aplicará la configuración actual de esta mercadería a las seleccionadas.
          </p>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Configuración a copiar</span>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={applyCategories.warehouse}
                onChange={(e) => setApplyCategories((c) => ({ ...c, warehouse: e.target.checked }))} />
              Bodega
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={applyCategories.equipment}
                onChange={(e) => setApplyCategories((c) => ({ ...c, equipment: e.target.checked }))} />
              Equipo (propio o tercerizado)
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={applyCategories.collaborators}
                onChange={(e) => setApplyCategories((c) => ({ ...c, collaborators: e.target.checked }))} />
              Colaboradores (propios o cuadrilla tercerizada)
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Mercaderías destino</span>
              <button
                type="button"
                onClick={() => {
                  const all = selectableMerchandises.map((m) => m.assignment_merchandise_id);
                  setApplyTargets(applyTargets.length === all.length ? [] : all);
                }}
                className="text-xs font-semibold text-blue-600 dark:text-blue-300"
              >
                {applyTargets.length === selectableMerchandises.length ? "Quitar todas" : "Seleccionar todas"}
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto rounded-md border border-slate-300 dark:border-slate-600 p-2">
              {selectableMerchandises.map((m) => (
                <label key={m.assignment_merchandise_id} className="flex items-center gap-2 py-1 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={applyTargets.includes(m.assignment_merchandise_id)}
                    onChange={(e) => {
                      setApplyTargets((prev) =>
                        e.target.checked
                          ? [...prev, m.assignment_merchandise_id]
                          : prev.filter((id) => id !== m.assignment_merchandise_id),
                      );
                    }}
                  />
                  {[m.merchandise_name || m.merchandise_id || "Mercadería", m.merchandise_presentation_name]
                    .filter(Boolean)
                    .join(" · ")}
                </label>
              ))}
            </div>
          </div>

          {applyError && (
            <p role="alert" className="text-xs text-red-500">{applyError}</p>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" size="small" label="Cancelar" disabled={isApplying}
              onClick={() => setIsApplyOpen(false)} className="text-[12px]! rounded-md! bg-slate-500 text-white!" />
            <Button
              type="button"
              size="small"
              label={isApplying ? "Aplicando..." : "Aplicar"}
              disabled={
                isApplying ||
                (!applyCategories.warehouse && !applyCategories.equipment && !applyCategories.collaborators) ||
                applyTargets.length === 0
              }
              onClick={async () => {
                if (!onApplyConfig) return;
                const cats = applyCategories;
                if (!cats.warehouse && !cats.equipment && !cats.collaborators) return;
                if (applyTargets.length === 0) return;
                setIsApplying(true);
                setApplyError("");
                try {
                  await onApplyConfig({
                    categories: cats,
                    targetIds: applyTargets,
                    source: {
                      warehouseId: draft.warehouseId,
                      equipmentId: draft.equipmentId,
                      hasMachine: draft.hasMachine,
                      machines: draft.machines,
                      collaborators: draft.collaborators,
                      hasCrew: draft.hasCrew,
                      crews: draft.crews,
                    },
                  });
                  setIsApplyOpen(false);
                } catch (err) {
                  const apiErr = err as Partial<ApiErrorResponse> | undefined;
                  setApplyError(
                    apiErr?.error?.description ||
                      (err instanceof Error ? err.message : "") ||
                      "No se pudo aplicar la configuración.",
                  );
                } finally {
                  setIsApplying(false);
                }
              }}
              className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!"
            />
          </div>
        </div>
      </Modal>

      {canCreateCatalogItems && (
        <>
          <Modal
            isOpen={isCreateMerchandiseOpen}
            onClose={closeCreateMerchandise}
            variant="form"
            size="sm"
            title="Crear mercadería"
          >
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void handleCreateMerchandise();
              }}
            >
              <InputText
                label="Nombre"
                value={newMerchandiseName}
                onChange={(e) => setNewMerchandiseName(e.target.value)}
                className={inputClass}
              />
              <InputText
                label="Descripción"
                value={newMerchandiseDescription}
                onChange={(e) => setNewMerchandiseDescription(e.target.value)}
                className={inputClass}
              />
              <Dropdown
                label="Categoría"
                appearance="dark"
                placeholder="Sin categoría"
                options={MERCHANDISE_CATEGORY_OPTIONS}
                value={newMerchandiseCategory || undefined}
                onChange={(v) => setNewMerchandiseCategory(text(v))}
                className={inputClass}
              />
              {createMerchandiseError && (
                <p role="alert" className="text-xs text-red-500">{createMerchandiseError}</p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" size="small" label="Cancelar" disabled={isCreatingMerchandise}
                  onClick={closeCreateMerchandise} className="text-[12px]! rounded-md! bg-slate-500 text-white!" />
                <Button type="submit" size="small" label="Guardar" isLoading={isCreatingMerchandise}
                  disabled={isCreatingMerchandise} className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!" />
              </div>
            </form>
          </Modal>

          <Modal
            isOpen={isCreatePresentationOpen}
            onClose={closeCreatePresentation}
            variant="form"
            size="sm"
            title="Crear presentación"
          >
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void handleCreatePresentation();
              }}
            >
              <InputText
                label="Nombre"
                value={newPresentationName}
                onChange={(e) => setNewPresentationName(e.target.value)}
                className={inputClass}
              />
              {createPresentationError && (
                <p role="alert" className="text-xs text-red-500">{createPresentationError}</p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" size="small" label="Cancelar" disabled={isCreatingPresentation}
                  onClick={closeCreatePresentation} className="text-[12px]! rounded-md! bg-slate-500 text-white!" />
                <Button type="submit" size="small" label="Guardar" isLoading={isCreatingPresentation}
                  disabled={isCreatingPresentation} className="text-[12px]! rounded-md! bg-alpac-primary-500 text-white!" />
              </div>
            </form>
          </Modal>
        </>
      )}
    </div>
  );
}