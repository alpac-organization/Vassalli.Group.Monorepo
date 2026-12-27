import { useMemo, useRef, useState } from "react";
import {
  Alert,
  Badges,
  Button,
  DataTable,
  DatePicker,
  type DatePickerValue,
  Dropdown,
  InputText,
  Modal,
  ScrollArea,
  Switch,
  TimePicker,
  type TimePickerValue,
} from "@alpac/design-system";
import { ImagePlus, Megaphone, Send, Trash2 } from "lucide-react";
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

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scope, setScope] = useState<TopicScope>("company");
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [bannerBase64, setBannerBase64] = useState<string | null>(null);
  const [bannerFileName, setBannerFileName] = useState<string | null>(null);
  const [pathRedirect, setPathRedirect] = useState("");
  const [scheduledDate, setScheduledDate] = useState<DatePickerValue>(null);
  const [scheduledTime, setScheduledTime] = useState<TimePickerValue>(null);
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

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({
        type: "error",
        title: "Archivo no válido",
        message: "Selecciona una imagen (PNG, JPG, WEBP).",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBannerBase64(reader.result);
        setBannerFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearBanner = () => {
    setBannerBase64(null);
    setBannerFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetForm = () => {
    setScope("company");
    setSelectedModuleCode("");
    setTitle("");
    setMessage("");
    clearBanner();
    setPathRedirect("");
    setScheduledDate(null);
    setScheduledTime(null);
    setSendInApp(true);
    setSendPush(true);
    setSendEmail(false);
  };

  const resolvedScheduledIso = useMemo(() => {
    if (!scheduledDate || !scheduledDate.isValid()) return null;
    const combined =
      scheduledTime && scheduledTime.isValid()
        ? scheduledDate
            .hour(scheduledTime.hour())
            .minute(scheduledTime.minute())
            .second(0)
            .millisecond(0)
        : scheduledDate.hour(8).minute(0).second(0).millisecond(0);
    return combined.toISOString();
  }, [scheduledDate, scheduledTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!title.trim() || !message.trim()) return;
    if (scope === "module" && !selectedModuleCode) return;
    if (!sendInApp && !sendPush && !sendEmail) {
      setFeedback({
        type: "error",
        title: "Selecciona al menos un canal",
        message:
          "Activa Alertas en el sistema, Notificación push o Correo electrónico.",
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
        image_url: bannerBase64 ?? null,
        path_redirect: pathRedirect.trim() || null,
        send_in_app: sendInApp,
        send_push: sendPush,
        send_email: sendEmail,
        scheduled_at: resolvedScheduledIso,
      });

      setFeedback({
        type: "success",
        title: resolvedScheduledIso
          ? "Notificación programada"
          : "Notificación enviada",
        message: "La notificación se procesó correctamente.",
      });
      resetForm();
      onCloseCreate();
    } catch {
      setFeedback({
        type: "error",
        title: "No se pudo procesar el comunicado",
        message: "Verifica tu conexión e intenta nuevamente.",
      });
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "title",
        label: "Comunicado / Evento",
        render: (row: NotificationBroadcastItem) => (
          <div className="flex items-center gap-3 min-w-[220px]">
            {row.image_url && (
              <img
                src={row.image_url}
                alt={row.title}
                className="h-10 w-14 shrink-0 rounded-md object-cover border border-slate-200 dark:border-white/10"
              />
            )}
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {row.title}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[280px]">
                {row.message}
              </span>
            </div>
          </div>
        ),
      },
      {
        key: "scope_type",
        label: "Alcance",
        render: (row: NotificationBroadcastItem) => (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {row.module_name ? row.module_name : "Toda la empresa"}
            </span>
            {row.scheduled_at && (
              <span className="text-[11px] text-slate-400">
                {new Date(row.scheduled_at).toLocaleString("es-NI", {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </span>
            )}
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
                label="Sistema"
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
                label="Correo"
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
          message={`Empresa activa: ${companyName || companyAlias}.`}
        />
      )}

      <DataTable
        isLoading={broadcastsQuery.isPending}
        loadingTitle="Cargando comunicados..."
        title="Comunicados, eventos y mensajes"
        data={broadcastsQuery.data ?? []}
        columns={columns}
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={onCloseCreate}
        title="Mandar notificación"
        description="Envía notificaciones a toda la empresa o a un módulo específico, al instante o programadas."
        size="2xl"
        mobileFullScreen
        panelClassName="flex flex-col overflow-hidden"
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
                  label="Alcance"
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
                    <span className={labelClassName}>Empresa destino</span>
                    <div className="flex h-11 sm:h-12 items-center gap-2 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-[#1e2229] px-3 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <Megaphone size={15} className="shrink-0 text-blue-500" />
                      <span className="truncate">
                        {companyName || companyAlias}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <InputText
                label="Título"
                placeholder="Ej. Aviso de cierre mensual o evento"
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
                  placeholder="Escribe el detalle de la notificación..."
                  className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#272b34] px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              {/* Subida de banner desde archivo local (se sube a S3 en backend) */}
              <div className="flex flex-col gap-1.5">
                <label className={labelClassName}>
                  Banner / Imagen (opcional)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBannerFileChange}
                  className="hidden"
                />

                {bannerBase64 ? (
                  <div className="relative overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
                    <img
                      src={bannerBase64}
                      alt="Vista previa del banner"
                      className="h-40 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 bg-slate-100/95 px-3 py-2 text-xs dark:bg-[#1e2229]/95">
                      <span className="truncate text-slate-600 dark:text-slate-300">
                        {bannerFileName}
                      </span>
                      <button
                        type="button"
                        onClick={clearBanner}
                        className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={13} />
                        <span>Quitar</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-xs text-slate-500 transition-colors hover:border-blue-500 hover:text-blue-500 dark:border-slate-600 dark:bg-white/[0.02] dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
                  >
                    <ImagePlus size={20} />
                    <span className="font-medium">
                      Seleccionar imagen desde tu computadora
                    </span>
                    <span className="text-[11px] opacity-75">
                      PNG, JPG o WEBP · Se guardará automáticamente en la nube
                    </span>
                  </button>
                )}
              </div>

              <InputText
                label="Ruta de redirección (opcional)"
                placeholder="/purchasing"
                value={pathRedirect}
                onChange={(e) => setPathRedirect(e.target.value)}
                labelClassName={labelClassName}
                className={inputClassName}
              />

              <div className="grid grid-cols-2 gap-3">
                <DatePicker
                  label="Programar fecha (opcional)"
                  labelAbove
                  fieldWidth="large"
                  disablePast
                  format="DD/MM/YYYY"
                  value={scheduledDate}
                  onChange={(val) => {
                    setScheduledDate(val);
                    if (!val) setScheduledTime(null);
                  }}
                  labelClassName={labelClassName}
                />

                <TimePicker
                  label="Hora programada (opcional)"
                  labelAbove
                  fieldWidth="large"
                  disabled={!scheduledDate}
                  value={scheduledTime}
                  onChange={(val) => setScheduledTime(val)}
                  labelClassName={labelClassName}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-slate-200 dark:border-neutral-700 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Alertas en el sistema
                  </span>
                  <Switch
                    checked={sendInApp}
                    onChange={(e) => setSendInApp(e.target.checked)}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Notificación push
                  </span>
                  <Switch
                    checked={sendPush}
                    onChange={(e) => setSendPush(e.target.checked)}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Correo electrónico
                  </span>
                  <Switch
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-neutral-700">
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
                  : resolvedScheduledIso
                    ? "Programar notificación"
                    : "Enviar ahora"
              }
              icon={<Send size={15} />}
              className="w-full! sm:w-auto! min-w-40 text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
