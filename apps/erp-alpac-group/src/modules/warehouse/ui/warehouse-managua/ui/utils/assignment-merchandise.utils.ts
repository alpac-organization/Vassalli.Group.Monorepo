import type {
  CreateAssignmentCollaboratorBody,
  CreateAssignmentMerchandiseBody,
} from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/create-assignment";
import type { UpdateAssignmentMerchandiseBody } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/update-assignment";
import type { AssignmentMerchandiseDetailsDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignment-details";
import type { MerchandiseChanges } from "@app/modules/warehouse/ui/warehouse-managua/ui/components/merchandise-edit-form/merchandise-edit-form";

export type OutsourcedCrewEntry = {
  name?: string | null;
  identification_number?: string | null;
};

export type OutsourcedMachineEntry = {
  type?: string | number | null;
  supplier?: string | null;
  chasis?: string | null;
};

export const MACHINERY_TYPE_LABELS = [
  "Montacargas",
  "Cargadora frontal",
  "Camión",
  "Camioneta",
  "Transportador",
  "Desbrozadora",
  "Generador",
  "Hidrolavadora",
  "Sopladora",
  "Motobomba",
];

export const MACHINERY_TYPE_OPTIONS = MACHINERY_TYPE_LABELS.map((label, i) => ({
  value: String(i + 1),
  label,
}));

export function getMachineryTypeLabel(type: string): string {
  const n = Number(type);
  return n >= 1 && n <= MACHINERY_TYPE_LABELS.length
    ? MACHINERY_TYPE_LABELS[n - 1]
    : type
      ? `Tipo ${type}`
      : "Maquinaria";
}

// El radio del form usa etiquetas compactas; la vista read-only usa el nombre completo del rol.
export const COLLABORATOR_ROLE_OPTIONS = [
  { value: "1", label: "Auxiliar" },
  { value: "2", label: "Montacargas" },
];

const COLLABORATOR_ROLE_LABELS: Record<string, string> = {
  WarehouseAssistant: COLLABORATOR_ROLE_OPTIONS[0].label,
  ForkliftOperator: "Operador de montacargas",
  "1": COLLABORATOR_ROLE_OPTIONS[0].label,
  "2": "Operador de montacargas",
};

export const MERCHANDISE_CATEGORY_OPTIONS = [
  { label: "Refrigerada", value: "1" },
  { label: "Perecedera", value: "2" },
  { label: "Peligrosa", value: "3" },
  { label: "Ordinaria", value: "4" },
  { label: "Química", value: "5" },
];

const CATEGORY_LABELS: Record<string, string> = {
  None: "—",
  Refrigerated: MERCHANDISE_CATEGORY_OPTIONS[0].label,
  Perishable: MERCHANDISE_CATEGORY_OPTIONS[1].label,
  Dangerous: MERCHANDISE_CATEGORY_OPTIONS[2].label,
  Ordinary: MERCHANDISE_CATEGORY_OPTIONS[3].label,
  Chemicals: MERCHANDISE_CATEGORY_OPTIONS[4].label,
};

export const MERCHANDISE_TYPE_OPTIONS = [
  { value: "1", label: "Granel" },
  { value: "2", label: "Armado" },
];

const TYPE_LABELS: Record<string, string> = {
  Bulk: MERCHANDISE_TYPE_OPTIONS[0].label,
  Armed: MERCHANDISE_TYPE_OPTIONS[1].label,
  "1": MERCHANDISE_TYPE_OPTIONS[0].label,
  "2": MERCHANDISE_TYPE_OPTIONS[1].label,
};

export function labelOf(
  map: Record<string, string>,
  v: unknown,
): string {
  return v == null || v === "" ? "—" : (map[String(v)] ?? String(v));
}

export function getCollaboratorRoleLabel(role: unknown): string {
  return labelOf(COLLABORATOR_ROLE_LABELS, role);
}

export function getMerchandiseCategoryLabel(category: unknown): string {
  return labelOf(CATEGORY_LABELS, category);
}

export function getMerchandiseTypeLabel(type: unknown): string {
  return labelOf(TYPE_LABELS, type);
}

export function normalizeMerchandiseType(v: unknown): string {
  const s = v == null ? "" : String(v).toLowerCase();
  if (s === "1" || s === "bulk") return "1";
  if (s === "2" || s === "armed") return "2";
  return "1";
}

export function parseOutsourcedResources(raw?: string | null): {
  crews: OutsourcedCrewEntry[];
  machines: OutsourcedMachineEntry[];
} {
  try {
    const resource = (raw ? JSON.parse(raw) : null)?.outsourced_resource?.[0] ?? {};
    return {
      crews: Array.isArray(resource.outsourced_crews)
        ? resource.outsourced_crews
        : [],
      machines: Array.isArray(resource.outsourced_machineries)
        ? resource.outsourced_machineries
        : [],
    };
  } catch {
    return { crews: [], machines: [] };
  }
}

function mapActiveCollaborators(
  collaborators: MerchandiseChanges["collaborators"],
): CreateAssignmentCollaboratorBody[] {
  return (collaborators ?? [])
    .filter((c) => !c.is_deleted)
    .map((c) => ({
      collaborator_id: c.collaborator_id,
      role: Number(c.role) || 1,
    }));
}

function baseMerchandiseFields(changes: MerchandiseChanges) {
  return {
    merchandise_id: changes.merchandise_id ?? null,
    merchandise_presentation_id: changes.merchandise_presentation_id ?? null,
    merchandise_type: changes.merchandise_type ?? null,
    quantity: changes.quantity ?? null,
    weight: changes.weight ?? null,
    package_count: changes.package_count ?? null,
    merchandise_description: changes.merchandise_description ?? null,
    observations: changes.observations ?? null,
    warehouse_id: changes.warehouse_id ?? null,
    equipment_id: changes.equipment_id ?? null,
  };
}

// Alta dentro de POST /assignments (CreateAssignmentModal).
export function mapChangesToCreateMerchandiseBody(
  changes: MerchandiseChanges,
  previousCollaborators?: CreateAssignmentCollaboratorBody[],
): CreateAssignmentMerchandiseBody {
  return {
    ...baseMerchandiseFields(changes),
    collaborators:
      changes.collaborators !== undefined
        ? mapActiveCollaborators(changes.collaborators)
        : (previousCollaborators ?? []),
    has_outsourced_crew: Boolean(changes.has_outsourced_crew),
    outsourced_crews: changes.has_outsourced_crew
      ? (changes.outsourced_crews ?? [])
      : [],
    has_outsourced_machinery: Boolean(changes.has_outsourced_machinery),
    outsourced_machineries: changes.has_outsourced_machinery
      ? (changes.outsourced_machineries ?? [])
      : [],
  };
}

// Alta de una mercadería en asignación existente (PATCH sin assignment_merchandise_id).
export function mapChangesToNewAssignmentMerchandiseBody(
  changes: MerchandiseChanges,
): UpdateAssignmentMerchandiseBody {
  const crews = (changes.outsourced_crews ?? []).filter(
    (c) => Boolean(c.name?.trim()) || Boolean(c.identification_number?.trim()),
  );
  const machines = changes.outsourced_machineries ?? [];
  const hasCrew = crews.length > 0;
  const hasMachine = machines.length > 0;

  return {
    ...baseMerchandiseFields(changes),
    has_outsourced_crew: hasCrew,
    outsourced_crews: hasCrew ? crews : [],
    has_outsourced_machinery: hasMachine,
    outsourced_machineries: hasMachine ? machines : [],
    collaborators: mapActiveCollaborators(changes.collaborators),
    is_deleted: false,
  };
}

// Edición de una mercadería existente (PATCH con assignment_merchandise_id).
export function mapChangesToUpdateMerchandiseBody(
  item: AssignmentMerchandiseDetailsDto,
  changes: MerchandiseChanges,
): UpdateAssignmentMerchandiseBody {
  return {
    assignment_merchandise_id: item.assignment_merchandise_id,
    merchandise_id: changes.merchandise_id ?? item.merchandise_id,
    merchandise_presentation_id:
      changes.merchandise_presentation_id ?? item.merchandise_presentation_id,
    merchandise_type:
      changes.merchandise_type ??
      (item.merchandise_type != null ? Number(item.merchandise_type) : null),
    quantity: changes.quantity,
    weight: changes.weight,
    package_count: changes.package_count,
    merchandise_description: changes.merchandise_description,
    observations: changes.observations,
    warehouse_id: changes.warehouse_id,
    equipment_id: changes.equipment_id,
    collaborators: changes.collaborators,
    has_outsourced_crew: changes.has_outsourced_crew,
    has_outsourced_machinery: changes.has_outsourced_machinery,
    outsourced_crews: changes.outsourced_crews,
    outsourced_machineries: changes.outsourced_machineries,
    is_deleted: changes.is_deleted ?? false,
  };
}
