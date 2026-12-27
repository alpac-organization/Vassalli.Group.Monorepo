import { useMemo, useState } from "react";
import {
  Alert,
  Badges,
  Button,
  DataTable,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  Switch,
} from "@alpac/design-system";
import { Megaphone, Send } from "lucide-react";
import {
  FORM_INPUT_FOCUS_TEXT_CLASS_NAME as inputClassName,
  FORM_LABEL_CLASS_NAME as labelClassName,
} from "@app/shared/constants";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useNotificationBroadcasts } from "@app/modules/dashboard/ui/hooks/useNotificationManagement";
import type { NotificationBroadcastItem } from "@app/modules/dashboard/domain/ApiContract/Responses/in-app-notification.response";

type TopicScope = "company" | "module";

interface TopicsBroadcastsTabProps {
  companyAlias: string;
  companyName: string;
  modules: Array<{ module_id: string; code: string; name: string }>;
  isCreateOpen: boolean;
  onCloseCreate: () => void;
}

const dropdownClassName =
  "w-full! rounded-md! text-[15px]! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-600!";

const SCOPE_OPTIONS = [
  { label: "Empresa actual", value: "company" },
  { label: "Módulo específico", value: "module" },
];

const STATUS_META: Record<string, { label: string; color: string }> = {
  sent: {
    label: "Enviado",
    color: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  },
  scheduled: {
    label: "Programado",
    color: "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30",
  },
  sending: {
    label: "Enviando",
    color: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  },
  draft: {
    label: "Borrador",
    color: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
  },
};

export const TopicsBroadcastsTab = ({
  companyAlias,
  companyName,
  modules,
  isCreateOpen,
  onCloseCreate,
}: TopicsBroadcastsTabProps) => {
  const companyId = useUserStore((s) => s.companyId);
  const { broadcastsQuery, createBroadcast } =
    useNotificationBroadcasts(companyId);

  const [scope, setScope] = useState<TopicScope>("company");
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [pathRedirect, setPathRedirect] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [sendInApp, setSendInApp] = useState(true);
  const [sendPush, setSendPush] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
  } | null>(null);

  const safeCompanyKey = (companyAlias || "empresa").toLowerCase();

  const topicKey = useMemo(() => {
    if (scope === "module" && selectedModuleCode) {
      return `erp.${safeCompanyKey}.mod.${selectedModuleCode.toLowerCase()}`;
    }
    return `erp.${safeCompanyKey}.all`;
  }, [scope, safeCompanyKey, selectedModuleCode]);

  const moduleOptions = useMemo(
    () =>
      modules.map((m) => ({
        label: `${m.code} · ${m.name}`,
        value: m.code,
      })),
    [modules],
  );

  const resetForm = () => {
    setScope("company");
    setSelectedModuleCode("");
    setTitle("");
    setMessage("");
    setImageUrl("");
    setPathRedirect("");
    setScheduledAt("");
    setSendInApp(true);
    setSendPush(true);
    setSendEmail(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!title.trim() || !message.trim()) return;
    if (scope === "module" && !selectedModuleCode) return;
    if (!sendInApp && !sendPush && !sendEmail) {
      setFeedback({
        type: "error",
        title: "Selecciona al menos un canal",
        message: "Debes activar Notificación in-app, Notificación push o Correo electrónico para enviar el comunicado.",
      });
      return;
    }

    const moduleMatch = modules.find((m) => m.code === selectedModuleCode);

    try {
      await createBroadcast.mutateAsync({
        scope_type: scope,
        module_id: scope === "module" ? (moduleMatch?.module_id ?? null) : null,
        topic_key: topicKey,
        title: title.trim(),
        message: message.trim(),
        image_url: imageUrl.trim() || null,
        path_redirect: pathRedirect.trim() || null,
        send_in_app: sendInApp,
        send_push: sendPush,
        send_email: sendEmail,
        scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      });

      setFeedback({
        type: "success",
        title: scheduledAt ? "Comunicado programado" : "Comunicado enviado",
        message: `Topic ${topicKey} procesado correctamente.`,
      });
      resetForm();
      onCloseCreate();
    } catch {
      setFeedback({
        type: "error",
        title: "No se pudo procesar el comunicado",
        message: "Verifica tu conexión y que la migración de notificaciones esté aplicada en la base de datos.",
      });
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "title",
        label: "Comunicado",
        render: (row: NotificationBroadcastItem) => (
          <div className="flex flex-col gap-0.5 min-w-[220px]">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {row.title}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[300px]">
              {row.message}
            </span>
          </div>
        ),
      },
      {
        key: "topic_key",
        label: "Topic",
        render: (row: NotificationBroadcastItem) => (
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
              {row.topic_key ?? "-"}
            </span>
            {row.module_name ? (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {row.module_name}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "channels",
        label: "Canales",
        render: (row: NotificationBroadcastItem) => (
          <div className="flex flex-wrap gap-1.5">
            {row.send_in_app && (
              <Badges
                label="App"
                color="bg-blue-500/15 text-blue-400 border border-blue-500/30"
              />
            )}
            {row.send_push && (
              <Badges
                label="Push"
                color="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              />
            )}
            {row.send_email && (
              <Badges
                label="Email"
                color="bg-amber-500/15 text-amber-400 border border-amber-500/30"
              />
            )}
          </div>
        ),
      },
      {
        key: "status",
        label: "Estado",
        render: (row: NotificationBroadcastItem) => {
          const meta = STATUS_META[row.status] ?? STATUS_META.draft;
          return <Badges label={meta.label} color={meta.color} />;
        },
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-4 pt-2">
      {feedback && (
        <Alert
          type={feedback.type}
          title={feedback.title}
          message={feedback.message}
        />
      )}

      {broadcastsQuery.isError && (
        <Alert
          type="warning"
          title="No se pudieron cargar los comunicados"
          message={`Empresa activa: ${companyName || companyAlias}. Asegúrate de haber aplicado la migración EF Core en PostgreSQL.`}
        />
      )}

      <DataTable
        isLoading={broadcastsQuery.isPending}
        loadingTitle="Cargando comunicados..."
        title="Comunicados y Topics"
        data={broadcastsQuery.data ?? []}
        columns={columns}
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={onCloseCreate}
        title="Nuevo comunicado / topic"
        description="Envía notificaciones por empresa o por módulo con imagen opcional."
        size="2xl"
        mobileFullScreen
        panelClassName="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6"
        contentClassName="flex min-h-0 flex-1 flex-col"
      >
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <ScrollArea contentClassName="pb-4">
            <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Dropdown
              label="Alcance del topic"
              placeholder="Selecciona el alcance..."
              value={scope}
              onChange={(val) => setScope((val as TopicScope) || "company")}
              options={SCOPE_OPTIONS}
              appearance="dark"
              labelClassName="text-black! dark:text-white!"
              valueClassName="text-black! dark:text-white!"
              className={dropdownClassName}
            />

            {scope === "module" ? (
              <Dropdown
                label="Módulo destino"
                placeholder="Selecciona un módulo..."
                value={selectedModuleCode || null}
                onChange={(val) => setSelectedModuleCode(val ?? "")}
                options={moduleOptions}
                appearance="dark"
                labelClassName="text-black! dark:text-white!"
                valueClassName="text-black! dark:text-white!"
                className={dropdownClassName}
                isRequired
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className={labelClassName}>Topic generado</span>
                <div className="flex h-11 sm:h-12 items-center gap-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-[#1e2229] px-3 text-xs font-mono text-blue-600 dark:text-blue-400">
                  <Megaphone size={15} className="shrink-0" />
                  <span className="truncate">{topicKey}</span>
                </div>
              </div>
            )}
          </div>

          {scope === "module" && (
            <div className="flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#1e2229] px-3 py-2 text-xs font-mono text-blue-600 dark:text-blue-400">
              <Megaphone size={14} className="shrink-0" />
              <span className="truncate">{topicKey}</span>
            </div>
          )}

          <InputText
            label="Título"
            placeholder="Ej. Cierre contable de requisiciones"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            labelClassName={labelClassName}
            className={inputClassName}
            isRequired
          />

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName}>
              Mensaje <span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe el detalle del comunicado o recordatorio..."
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#272b34] px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputText
              label="URL de imagen (opcional)"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              labelClassName={labelClassName}
              className={inputClassName}
            />

            <InputText
              label="Ruta de redirección (opcional)"
              placeholder="/purchasing"
              value={pathRedirect}
              onChange={(e) => setPathRedirect(e.target.value)}
              labelClassName={labelClassName}
              className={inputClassName}
            />
          </div>

          {imageUrl.trim() && (
            <div className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
              <img
                src={imageUrl.trim()}
                alt="Vista previa del comunicado"
                className="h-36 w-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName}>
              Programar envío (opcional)
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="h-11 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#272b34] px-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-slate-200 dark:border-neutral-700 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Notificación in-app
              </span>
              <Switch checked={sendInApp} onChange={setSendInApp} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Notificación push
              </span>
              <Switch checked={sendPush} onChange={setSendPush} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Correo electrónico
              </span>
              <Switch checked={sendEmail} onChange={setSendEmail} />
            </div>
          </div>

            </div>
          </ScrollArea>

          <div className="mt-2 flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 dark:border-neutral-700 sm:flex-row sm:justify-end sm:gap-2.5">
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
              disabled={createBroadcast.isPending}
              label={
                createBroadcast.isPending
                  ? "Enviando..."
                  : scheduledAt
                    ? "Programar"
                    : "Enviar ahora"
              }
              icon={<Send size={15} />}
              className="w-full! sm:w-auto! min-w-36 text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
