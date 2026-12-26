import { useMemo, useState } from "react";
import {
  Alert,
  Badges,
  Button,
  DataTable,
  Dropdown,
  InputText,
  Modal,
} from "@alpac/design-system";
import { CalendarPlus } from "lucide-react";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
} from "@app/shared/constants";

type ReminderType = "reminder" | "holiday" | "event";
type RecurrenceRule = "none" | "daily" | "weekly" | "monthly" | "yearly";

interface ReminderDraft {
  id: string;
  reminder_type: ReminderType;
  title: string;
  description?: string;
  module_name: string;
  remind_at: string;
  recurrence_rule: RecurrenceRule;
  image_url?: string;
}

interface RemindersHolidaysTabProps {
  companyName: string;
  companyAlias: string;
  modules: Array<{ module_id: string; code: string; name: string }>;
  isCreateOpen: boolean;
  onCloseCreate: () => void;
}

const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const TYPE_OPTIONS = [
  { label: "Recordatorio", value: "reminder" },
  { label: "Día feriado / festivo", value: "holiday" },
  { label: "Evento", value: "event" },
];

const RECURRENCE_OPTIONS = [
  { label: "Único (no se repite)", value: "none" },
  { label: "Diario", value: "daily" },
  { label: "Semanal", value: "weekly" },
  { label: "Mensual", value: "monthly" },
  { label: "Anual", value: "yearly" },
];

const TYPE_LABELS: Record<ReminderType, { label: string; color: string }> = {
  reminder: {
    label: "Recordatorio",
    color: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
  },
  holiday: {
    label: "Feriado / Festivo",
    color: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  },
  event: {
    label: "Evento",
    color: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  },
};

export const RemindersHolidaysTab = ({
  companyName,
  companyAlias,
  modules,
  isCreateOpen,
  onCloseCreate,
}: RemindersHolidaysTabProps) => {
  const [reminderType, setReminderType] = useState<ReminderType>("holiday");
  const [moduleCode, setModuleCode] = useState<string>("ALL");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule>("yearly");
  const [imageUrl, setImageUrl] = useState("");
  const [items, setItems] = useState<ReminderDraft[]>([]);

  const moduleOptions = useMemo(
    () => [
      { label: "Toda la empresa", value: "ALL" },
      ...modules.map((m) => ({
        label: `${m.code} · ${m.name}`,
        value: m.code,
      })),
    ],
    [modules],
  );

  const resetForm = () => {
    setReminderType("holiday");
    setModuleCode("ALL");
    setTitle("");
    setDescription("");
    setRemindAt("");
    setRecurrenceRule("yearly");
    setImageUrl("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !remindAt) return;

    const match = modules.find((m) => m.code === moduleCode);
    const nextItem: ReminderDraft = {
      id: crypto.randomUUID(),
      reminder_type: reminderType,
      title: title.trim(),
      description: description.trim() || undefined,
      module_name: match ? `${match.code} · ${match.name}` : "Toda la empresa",
      remind_at: remindAt,
      recurrence_rule: recurrenceRule,
      image_url: imageUrl.trim() || undefined,
    };

    setItems((prev) => [nextItem, ...prev]);
    resetForm();
    onCloseCreate();
  };

  const columns = useMemo(
    () => [
      {
        key: "reminder_type",
        label: "Tipo",
        render: (row: ReminderDraft) => {
          const meta = TYPE_LABELS[row.reminder_type];
          return <Badges label={meta.label} color={meta.color} />;
        },
      },
      {
        key: "title",
        label: "Título",
        render: (row: ReminderDraft) => (
          <div className="flex flex-col gap-0.5 min-w-[200px]">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {row.title}
            </span>
            {row.description ? (
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[280px]">
                {row.description}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "module_name",
        label: "Alcance",
        render: (row: ReminderDraft) => (
          <span className="text-xs text-slate-700 dark:text-slate-300">
            {row.module_name}
          </span>
        ),
      },
      {
        key: "remind_at",
        label: "Fecha / Hora",
        render: (row: ReminderDraft) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {new Date(row.remind_at).toLocaleString("es-NI", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        ),
      },
      {
        key: "recurrence_rule",
        label: "Recurrencia",
        render: (row: ReminderDraft) => (
          <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
            {RECURRENCE_OPTIONS.find((o) => o.value === row.recurrence_rule)
              ?.label ?? row.recurrence_rule}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-4 pt-2">
      <Alert
        type="info"
        title="Recordatorios y días feriados por empresa y módulo"
        message={`Empresa activa: ${companyName || companyAlias}. La persistencia en BD (scheduled_reminders) se activará al publicar ERP.Core 1.239.5 y ejecutar la migración EF Core.`}
      />

      <DataTable
        title="Recordatorios, eventos y feriados"
        data={items}
        columns={columns}
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={onCloseCreate}
        title="Nuevo recordatorio o feriado"
        description="Agenda recordatorios de tareas, eventos o días festivos a nivel de empresa o módulo."
        size="2xl"
        mobileFullScreen
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Dropdown
              label="Tipo"
              placeholder="Selecciona un tipo..."
              value={reminderType}
              onChange={(val) =>
                setReminderType((val as ReminderType) || "reminder")
              }
              options={TYPE_OPTIONS}
              appearance="dark"
              labelClassName="text-black! dark:text-white!"
              valueClassName="text-black! dark:text-white!"
              className={dropdownClassName}
            />

            <Dropdown
              label="Empresa / Módulo"
              placeholder="Selecciona el alcance..."
              value={moduleCode}
              onChange={(val) => setModuleCode(val ?? "ALL")}
              options={moduleOptions}
              appearance="dark"
              labelClassName="text-black! dark:text-white!"
              valueClassName="text-black! dark:text-white!"
              className={dropdownClassName}
            />
          </div>

          <InputText
            label="Título"
            placeholder="Ej. Feriado Día del Trabajador"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            labelClassName={labelClassName}
            className={inputClassName}
            isRequired
          />

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName}>Descripción (opcional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles adicionales o instrucciones..."
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#272b34] px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName}>
                Fecha y hora <span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={remindAt}
                onChange={(e) => setRemindAt(e.target.value)}
                className="h-11 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#272b34] px-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500"
              />
            </div>

            <Dropdown
              label="Recurrencia"
              placeholder="Selecciona frecuencia..."
              value={recurrenceRule}
              onChange={(val) =>
                setRecurrenceRule((val as RecurrenceRule) || "none")
              }
              options={RECURRENCE_OPTIONS}
              appearance="dark"
              labelClassName="text-black! dark:text-white!"
              valueClassName="text-black! dark:text-white!"
              className={dropdownClassName}
            />
          </div>

          <InputText
            label="URL de imagen (opcional)"
            placeholder="https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            labelClassName={labelClassName}
            className={inputClassName}
          />

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-neutral-700">
            <Button
              type="button"
              size="giant"
              label="Cancelar"
              onClick={onCloseCreate}
              className="w-full! sm:w-auto! min-w-28 text-[14px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600!"
            />
            <Button
              type="submit"
              size="giant"
              label="Guardar"
              icon={<CalendarPlus size={15} />}
              className="w-full! sm:w-auto! min-w-36 text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
