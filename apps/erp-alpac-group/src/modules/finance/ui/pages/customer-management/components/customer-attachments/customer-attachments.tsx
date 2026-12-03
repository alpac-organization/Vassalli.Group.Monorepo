import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Button, InputText, Tooltip } from "@alpac/design-system";
import { FileTextIcon, PaperclipIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Loader } from "@app/shared/components/loaders/loader";
import { Popover } from "@app/shared/components/popover/popover";
import { fileToBase64 } from "@app/shared/utils/fileToBase64";
import type { CustomerAttachmentDto, CustomerAttachmentInput } from "@app/modules/finance/ui/pages/customer-management/customer-management.types";

type Props = {
  existing: CustomerAttachmentDto[];
  value: CustomerAttachmentInput[];
  deletedIds: string[];
  isEditing?: boolean;
  onAdd: (files: CustomerAttachmentInput[]) => void;
  onRemoveNew: (index: number) => void;
  onRemoveExisting: (id: string) => void;
  onRenameNew: (index: number, name: string) => void;
};

const formatSize = (bytes?: number | null) => {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const pdfDataUrl = (base64?: string | null) => `data:application/pdf;base64,${base64 ?? ""}`;
const imageDataUrl = (base64?: string | null) => `data:image/jpeg;base64,${base64 ?? ""}`;

const splitFileName = (name: string): { base: string; ext: string } => {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return { base: name, ext: "" };
  return { base: name.slice(0, dot), ext: name.slice(dot + 1) };
};

type EditingTarget =
  | { kind: "new"; index: number }
  | { kind: "existing"; id: string }
  | null;

type TooltipData = {
  key: string;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  date: string;
};

export const CustomerAttachments = ({
  existing, value, deletedIds, isEditing = false, onAdd, onRemoveNew, onRemoveExisting, onRenameNew,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingTarget, setEditingTarget] = useState<EditingTarget>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [extension, setExtension] = useState("");
  const [renamedExisting, setRenamedExisting] = useState<Record<string, string>>({});
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const showTooltip = (data: TooltipData, event: MouseEvent<HTMLDivElement>) => {
    tooltipRef.current = event.currentTarget;
    setTooltip(data);
  };

  const hideTooltip = () => {
    tooltipRef.current = null;
    setTooltip(null);
  };

  useEffect(() => {
    if (!previewSrc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewSrc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewSrc]);

  const openInNewTab = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const closeRename = () => {
    setEditingTarget(null);
    setAnchorEl(null);
    setExtension("");
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsProcessing(true);
    try {
      const next: CustomerAttachmentInput[] = [];
      for (const file of Array.from(files)) {
        const result = await fileToBase64(file);
        const fileType = file.type.startsWith("image/") ? "image" : "document";
        next.push({
          file_name: result.file_name,
          file_type: fileType,
          file_base64: result.image_base64,
        });
      }
      onAdd(next);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const visibleExisting = existing.filter((a) => !deletedIds.includes(a.attachment_id));

  const openRenameNew = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    const current = value[index]?.file_name ?? "";
    const { base, ext } = splitFileName(current);
    setEditingTarget({ kind: "new", index });
    setAnchorEl(event.currentTarget);
    setNameDraft(base);
    setExtension(ext);
  };

  const openRenameExisting = (attachment: CustomerAttachmentDto, event: MouseEvent<HTMLButtonElement>) => {
    const current = renamedExisting[attachment.attachment_id] ?? attachment.file_name;
    const { base, ext } = splitFileName(current);
    setEditingTarget({ kind: "existing", id: attachment.attachment_id });
    setAnchorEl(event.currentTarget);
    setNameDraft(base);
    setExtension(ext);
  };

  const handleSaveName = () => {
    const base = nameDraft.trim();
    const name = base ? (extension ? `${base}.${extension}` : base) : "";
    if (!name || !editingTarget) {
      closeRename();
      return;
    }
    if (editingTarget.kind === "new") {
      onRenameNew(editingTarget.index, name);
    } else {
      setRenamedExisting((prev) => ({ ...prev, [editingTarget.id]: name }));
    }
    closeRename();
  };

  const renameContent = (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleSaveName();
      }}
    >
      <div className="flex items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <InputText
            label="Nombre del archivo"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="w-full! rounded-md! text-[14px]! dark:bg-[#272b34]! dark:border-slate-600!"
            labelClassName="text-black! dark:text-white!"
          />
        </div>
        {extension ? (
          <span className="shrink-0 pb-0.5 text-sm text-slate-500 dark:text-slate-400">
            .{extension}
          </span>
        ) : null}
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          size="small"
          label="Cancelar"
          onClick={closeRename}
        />
        <Button
          type="submit"
          size="small"
          label="Guardar"
          className="text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
        />
      </div>
    </form>
  );

  const actions = (content: ReactNode) => (
    <div className="absolute right-1.5 top-1.5 z-10 flex flex-col gap-1.5">{content}</div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          <PaperclipIcon size={18} className="text-slate-400" /> Adjuntos
        </div>
        {isEditing ? (
          <Button
            type="button"
            size="small"
            label="Agregar adjunto"
            onClick={() => inputRef.current?.click()}
          />
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {isProcessing ? <Loader title="Procesando adjuntos..." /> : null}

      {visibleExisting.length === 0 && value.length === 0 && !isProcessing ? (
        <p className="m-0! text-sm! text-slate-500! dark:text-slate-400!">Sin adjuntos.</p>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {visibleExisting.map((attachment) => {
            const isImage = attachment.file_type === "image";
            const displayName = renamedExisting[attachment.attachment_id] ?? attachment.file_name;
            const isEditingThis = editingTarget?.kind === "existing" && editingTarget.id === attachment.attachment_id;

            return (
              <div
                key={attachment.attachment_id}
                className="relative"
                onMouseEnter={!isEditing ? (e) => showTooltip({
                  key: attachment.attachment_id,
                  name: displayName,
                  type: isImage ? "Imagen" : "PDF",
                  size: formatSize(attachment.size_bytes),
                  uploadedBy: attachment.uploaded_by_user_name ?? "—",
                  date: attachment.uploaded_at ? new Date(attachment.uploaded_at).toLocaleString() : "—",
                }, e) : undefined}
                onMouseLeave={!isEditing ? hideTooltip : undefined}
              >
                <div
                  className={`aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-neutral-700 dark:bg-neutral-800 ${!isEditing ? "cursor-pointer" : ""}`}
                  onClick={!isEditing ? () => (isImage ? setPreviewSrc(attachment.file_url) : openInNewTab(attachment.file_url)) : undefined}
                >
                  {isImage ? (
                    <img
                      src={attachment.file_url}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <object
                      data={attachment.file_url}
                      type="application/pdf"
                      className="pointer-events-none h-full w-full bg-white"
                      title={displayName}
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                        <FileTextIcon size={22} />
                        <span className="text-[10px]">PDF</span>
                      </div>
                    </object>
                  )}
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1.5 pt-4">
                  <span className="block truncate text-[10px] font-medium text-white" title={displayName}>
                    {displayName}
                  </span>
                  <span className="block truncate text-[9px] text-white/70">
                    {formatSize(attachment.size_bytes)}
                    {attachment.uploaded_by_user_name ? ` · ${attachment.uploaded_by_user_name}` : ""}
                  </span>
                </div>

                {isEditing ? actions(
                  <>
                    <button
                      type="button"
                      onClick={() => onRemoveExisting(attachment.attachment_id)}
                      className="rounded-md bg-black/50 p-1.5 text-white transition-colors hover:bg-black/70"
                      aria-label={`Eliminar ${displayName}`}
                    >
                      <Trash2Icon size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => openRenameExisting(attachment, e)}
                      className="rounded-md bg-black/50 p-1.5 text-white transition-colors hover:bg-black/70"
                      aria-label={`Renombrar ${displayName}`}
                    >
                      <PencilIcon size={14} />
                    </button>
                  </>
                ) : null}

                <Popover
                  isOpen={isEditingThis}
                  onClose={closeRename}
                  anchor={anchorEl}
                >
                  {renameContent}
                </Popover>
              </div>
            );
          })}

          {value.map((file, index) => {
            const isImage = file.file_type === "image";
            const isEditingThis = editingTarget?.kind === "new" && editingTarget.index === index;

            return (
              <div
                key={`${file.file_name}-${index}`}
                className="relative"
                onMouseEnter={!isEditing ? (e) => showTooltip({
                  key: `new-${index}`,
                  name: file.file_name,
                  type: isImage ? "Imagen" : "PDF",
                  size: "Pendiente",
                  uploadedBy: "Tú",
                  date: "Pendiente",
                }, e) : undefined}
                onMouseLeave={!isEditing ? hideTooltip : undefined}
              >
                <div
                  className={`aspect-square overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 dark:border-neutral-600 dark:bg-neutral-800 ${!isEditing ? "cursor-pointer" : ""}`}
                  onClick={!isEditing ? () => (isImage ? setPreviewSrc(imageDataUrl(file.file_base64)) : openInNewTab(pdfDataUrl(file.file_base64))) : undefined}
                >
                  {isImage ? (
                    <img
                      src={imageDataUrl(file.file_base64)}
                      alt={file.file_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <object
                      data={pdfDataUrl(file.file_base64)}
                      type="application/pdf"
                      className="pointer-events-none h-full w-full bg-white"
                      title={file.file_name}
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                        <FileTextIcon size={22} />
                        <span className="text-[10px]">PDF</span>
                      </div>
                    </object>
                  )}
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1.5 pt-4">
                  <span className="block truncate text-[10px] font-medium text-white" title={file.file_name}>
                    {file.file_name}
                  </span>
                </div>

                {actions(
                  <>
                    <button
                      type="button"
                      onClick={() => onRemoveNew(index)}
                      className="rounded-md bg-black/50 p-1.5 text-white transition-colors hover:bg-black/70"
                      aria-label={`Quitar ${file.file_name}`}
                    >
                      <Trash2Icon size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => openRenameNew(index, e)}
                      className="rounded-md bg-black/50 p-1.5 text-white transition-colors hover:bg-black/70"
                      aria-label={`Renombrar ${file.file_name}`}
                    >
                      <PencilIcon size={14} />
                    </button>
                  </>
                )}

                <Popover
                  isOpen={isEditingThis}
                  onClose={closeRename}
                  anchor={anchorEl}
                >
                  {renameContent}
                </Popover>
              </div>
            );
          })}
        </div>
      )}

      {previewSrc ? (
        <div
          className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewSrc(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa de imagen"
        >
          <img
            src={previewSrc}
            alt="Vista previa"
            className="max-h-[40vh] max-w-[40vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      {tooltip ? (
        <Tooltip anchorRef={tooltipRef} placement="top" key={tooltip.key}>
          <div className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white">{tooltip.name}</span>
            <span className="text-slate-600 dark:text-slate-300">Tipo: {tooltip.type}</span>
            <span className="text-slate-600 dark:text-slate-300">Tamaño: {tooltip.size}</span>
            <span className="text-slate-600 dark:text-slate-300">Subido por: {tooltip.uploadedBy}</span>
            <span className="text-slate-600 dark:text-slate-300">Fecha: {tooltip.date}</span>
          </div>
        </Tooltip>
      ) : null}
    </div>
  );
};
