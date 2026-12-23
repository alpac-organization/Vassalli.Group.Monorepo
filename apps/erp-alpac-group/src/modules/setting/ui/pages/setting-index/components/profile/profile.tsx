import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  Camera,
  CreditCard,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Trash2,
  User as UserIcon,
  Briefcase,
} from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMyProfile } from "@app/modules/setting/ui/hooks/useMyProfile";

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatIdentification(raw?: string | null): string {
  if (!raw) return "No registrada";
  const clean = raw.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  if (clean.length === 14) {
    return `${clean.slice(0, 3)}-${clean.slice(3, 9)}-${clean.slice(9)}`;
  }
  return raw;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

async function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen seleccionada."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("El archivo no es una imagen válida."));
      img.onload = () => {
        const maxSize = 512;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subvalue?: string;
}

const DetailRow = ({ icon, label, value, subvalue }: DetailRowProps) => (
  <div className="flex items-center gap-2.5 sm:gap-3">
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 sm:h-8 sm:w-8 dark:bg-white/[0.06] dark:text-slate-300">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className="m-0 text-[10px] font-medium leading-tight text-slate-500 sm:text-xs dark:text-slate-400">
        {label}
      </p>
      <p className="m-0 mt-0.5 truncate text-xs font-semibold leading-snug text-slate-900 sm:text-sm dark:text-white">
        {value}
      </p>
      {subvalue && (
        <p className="m-0 mt-0.5 truncate text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
          {subvalue}
        </p>
      )}
    </div>
  </div>
);

export const Profile = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarMenuRef = useRef<HTMLDivElement | null>(null);
  const userStore = useUserStore();
  const { myProfileQuery, updatePictureMutation } = useMyProfile();
  const { AlertComponent, handleRequestError, handleRequestSuccess } =
    useAlertState();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);

  useEffect(() => {
    if (!avatarMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        avatarMenuRef.current &&
        !avatarMenuRef.current.contains(event.target as Node)
      ) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [avatarMenuOpen]);

  const profile = myProfileQuery.data;
  const fullName = profile?.full_name || userStore.fullName || "Usuario";
  const userName = profile?.user_name || userStore.userName || "—";
  const email = profile?.email || userStore.email || "No registrado";
  const identification = formatIdentification(
    profile?.identification_number || userStore.identificationNumber,
  );
  const branchName = profile?.branch_name || userStore.branchCode || "No asignada";
  const workAreaName = profile?.work_area_name || "No asignada";
  const costCenterName =
    profile?.cost_center_name || userStore.costCenterName || "No asignado";
  const activePictureUrl =
    previewUrl || profile?.picture_url || userStore.pictureUrl || null;

  const isUploading = updatePictureMutation.isPending;

  const handleSelectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      handleRequestError(
        "Formato no permitido. Usa una imagen JPG, PNG o WEBP.",
        "Formato inválido",
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      handleRequestError(
        "La imagen supera el límite de 2 MB. Elige una más liviana.",
        "Archivo muy grande",
      );
      return;
    }

    try {
      const compressedBase64 = await compressImageToBase64(file);
      setPreviewUrl(compressedBase64);
      const result = await updatePictureMutation.mutateAsync(compressedBase64);
      if (result?.picture_url) {
        setPreviewUrl(result.picture_url);
      } else {
        setPreviewUrl(null);
      }
      handleRequestSuccess("Tu foto de perfil se actualizó correctamente.");
    } catch (error) {
      setPreviewUrl(null);
      handleRequestError(
        error,
        "No se pudo actualizar la foto de perfil. Intenta de nuevo.",
      );
    }
  };

  const handleRemovePicture = async () => {
    const previousUrl = activePictureUrl;
    setPreviewUrl(null);
    try {
      await updatePictureMutation.mutateAsync(null);
      handleRequestSuccess("Se eliminó tu foto de perfil.");
    } catch (error) {
      setPreviewUrl(previousUrl);
      handleRequestError(error, "No se pudo eliminar la foto de perfil.");
    }
  };

  return (
    <section id="perfil" className="scroll-mt-8 flex flex-col gap-3 sm:gap-6">
      {AlertComponent}

      {/* Tarjeta principal de Avatar + Identidad */}
      <div className="relative z-20 rounded-xl border border-slate-200/80 bg-white/80 p-3 shadow-2xs sm:rounded-2xl sm:p-6 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Avatar circular interactivo: muestra opciones en hover y en clic */}
          <div
            ref={avatarMenuRef}
            onMouseEnter={() => {
              if (!isUploading) setAvatarMenuOpen(true);
            }}
            onMouseLeave={() => setAvatarMenuOpen(false)}
            className="relative shrink-0"
          >
            <button
              type="button"
              disabled={isUploading}
              onClick={() => setAvatarMenuOpen((prev) => !prev)}
              aria-label="Opciones de foto de perfil"
              className="group relative flex h-12! w-12! min-h-12! min-w-12! cursor-pointer items-center justify-center overflow-hidden rounded-full! border-2! border-slate-200! bg-gradient-to-br from-blue-600 to-indigo-600 p-0! text-sm font-bold text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:cursor-wait sm:h-22! sm:w-22! sm:min-h-22! sm:min-w-22! sm:text-xl dark:border-slate-600!"
            >
              {activePictureUrl ? (
                <img
                  key={activePictureUrl}
                  src={activePictureUrl}
                  alt={fullName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span>{getInitials(fullName)}</span>
              )}

              {/* Overlay en hover */}
              {!isUploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-full bg-slate-950/60 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <Camera size={18} />
                  <span className="text-[11px] font-medium">Foto</span>
                </div>
              )}

              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-950/60 backdrop-blur-[1px]">
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                </div>
              )}
            </button>

            {/* Menú flotante con puente de hover para que no se cierre al bajar el cursor */}
            {avatarMenuOpen && !isUploading && (
              <div className="absolute top-full left-0 z-40 pt-2">
                <div className="w-48 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-[#1f242d]">
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg! border-0! bg-transparent! px-3! py-2! text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100! dark:text-slate-200 dark:hover:bg-white/[0.08]!"
                  >
                    <Camera size={14} className="shrink-0 text-blue-500" />
                    <span>{activePictureUrl ? "Cambiar foto" : "Agregar foto"}</span>
                  </button>

                  {activePictureUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        void handleRemovePicture();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg! border-0! bg-transparent! px-3! py-2! text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50! dark:text-red-400 dark:hover:bg-red-500/10!"
                    >
                      <Trash2 size={14} className="shrink-0" />
                      <span>Eliminar foto</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleSelectFile}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="m-0 truncate text-sm font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              {fullName}
            </h3>
            <p className="m-0 mt-0.5 break-all text-[11px] text-slate-500 sm:mt-1 sm:break-normal sm:text-sm dark:text-slate-400">
              @{userName} · {email}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-slate-500 sm:mt-2 sm:gap-x-4 sm:gap-y-1 sm:text-xs dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin size={11} className="shrink-0 text-slate-400 dark:text-slate-500" />
                <span>Sucursal:</span>
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  {branchName}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase size={11} className="shrink-0 text-slate-400 dark:text-slate-500" />
                <span>Área:</span>
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  {workAreaName}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers size={11} className="shrink-0 text-slate-400 dark:text-slate-500" />
                <span>Centro de costo:</span>
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  {costCenterName}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Información general */}
      <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white/80 p-3 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:p-6 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mb-2.5 sm:mb-4">
          <h3 className="m-0 text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">
            Información general
          </h3>
          <p className="m-0 mt-0.5 text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
            Datos de identidad asociados a tu usuario corporativo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:gap-5 md:grid-cols-3">
          <DetailRow
            icon={<UserIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            label="Nombre completo"
            value={fullName}
          />
          <DetailRow
            icon={<CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            label="Cédula de identidad"
            value={identification}
          />
          <DetailRow
            icon={<Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            label="Correo electrónico"
            value={email}
          />
        </div>
      </div>
    </section>
  );
};
