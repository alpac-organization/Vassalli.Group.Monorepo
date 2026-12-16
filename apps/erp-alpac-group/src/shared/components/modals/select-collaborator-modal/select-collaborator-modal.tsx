import { useEffect, useState } from "react";
import {
   BriefcaseIcon,
   Building2Icon,
   HashIcon,
   IdCardIcon,
   LayersIcon,
   MailIcon,
   PhoneIcon,
   RotateCcwIcon,
   SearchIcon,
   UserIcon,
} from "lucide-react";
import {
   Alert,
   Button,
   InputText,
   Modal,
   ScrollArea,
   SectionHeader,
} from "@alpac/design-system";

import { httpHandler } from "@app/core/adapters/axiosAdapter";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { CollaboratorServices } from "@app/modules/payroll/infrastructure/services/collaborator-services/CollaboratorServices";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";
import {
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { GetCollaboratorProfileDetailsResponse } from "@app/modules/payroll/domain/ApiContract/Responses/collaborator-responses/get-collaborator-profile.response";
import type { SelectCollaboratorModalProps } from "./select-collaborator-modal.types";

const collaboratorService = new CollaboratorServices(httpHandler);
const ICON_CLASS = "text-slate-500 dark:text-slate-300";

export const SelectCollaboratorModal = function ({
   isOpen,
   onClose,
   onSelect,
   selectedCollaboratorId = null,
}: SelectCollaboratorModalProps) {
   const { companyId, moduleCode } = useUserStore();
   const { getMappedError } = useMappedError();

   const [searchTerm, setSearchTerm] = useState("");
   const [isSearching, setIsSearching] = useState(false);
   const [errorMessage, setErrorMessage] = useState<string | null>(null);
   const [collaborator, setCollaborator] =
      useState<GetCollaboratorProfileDetailsResponse | null>(null);

   useEffect(() => {
      if (!isOpen) {
         setSearchTerm("");
         setErrorMessage(null);
         setCollaborator(null);
         setIsSearching(false);
      }
   }, [isOpen]);

   const handleSearch = async (event?: React.FormEvent) => {
      event?.preventDefault();
      const normalizedIdentification = searchTerm
         .replace(/-/g, "")
         .toUpperCase()
         .trim();

      if (!normalizedIdentification) {
         setErrorMessage("Ingresa el número de cédula del colaborador.");
         setCollaborator(null);
         return;
      }

      if (!companyId || !moduleCode) return;

      setIsSearching(true);
      setErrorMessage(null);
      setCollaborator(null);

      try {
         const details = await collaboratorService.GetCollaboratorProfileDetails({
            company_id: companyId,
            module_code: moduleCode,
            identification_number: normalizedIdentification,
         });
         setCollaborator(details);
      } catch (error) {
         const mapped = getMappedError(error);
         setErrorMessage(
            mapped.description || "No se encontró un colaborador con ese número de cédula.",
         );
      } finally {
         setIsSearching(false);
      }
   };

   const handleClear = () => {
      setSearchTerm("");
      setErrorMessage(null);
      setCollaborator(null);
   };

   const handleConfirmSelection = () => {
      if (!collaborator) return;
      onSelect(collaborator);
      onClose();
   };

   const isAlreadySelected =
      Boolean(collaborator?.collaborator_id) &&
      collaborator?.collaborator_id === selectedCollaboratorId;

   const jobPosition =
      collaborator?.working_information?.job_position ||
      collaborator?.work_position ||
      "—";

   const formattedIdentification = collaborator?.personal_information?.identification_number
      ? formatIdentificationNumber(collaborator.personal_information.identification_number)
      : "—";

   const email =
      collaborator?.working_information?.work_email ||
      collaborator?.personal_information?.personal_email ||
      null;

   const phone =
      collaborator?.working_information?.work_phone_number ||
      collaborator?.personal_information?.personal_phone_number ||
      null;

   const branchCode = collaborator?.working_information?.branch_code?.trim() || "";
   const branchName = collaborator?.working_information?.branch?.trim() || "";

   return (
      <Modal
         isOpen={isOpen}
         onClose={() => !isSearching && onClose()}
         variant="default"
         size="4xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <div className="pr-10 shrink-0">
               <SectionHeader
                  title="Detalle y búsqueda de colaborador"
                  subtitle="Consulta el detalle del colaborador por número de cédula."
               />
            </div>

            <form
               className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-end"
               onSubmit={(e) => void handleSearch(e)}
            >
               <div className="min-w-0 flex-1">
                  <InputText
                     label="Número de cédula"
                     placeholder="Ej. 001-010190-0001A"
                     value={searchTerm}
                     onChange={(e) =>
                        setSearchTerm(formatIdentificationNumber(e.target.value))
                     }
                     disabled={isSearching}
                     className={inputClassName}
                     labelClassName={labelClassName}
                  />
               </div>

               <div className="flex shrink-0 items-center gap-2">
                  <Button
                     type="submit"
                     size="giant"
                     label="Buscar"
                     icon={<SearchIcon size={16} />}
                     isLoading={isSearching}
                     disabled={isSearching || !searchTerm.trim()}
                     className="w-full! sm:w-auto! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  />
                  {(searchTerm || collaborator || errorMessage) && (
                     <Button
                        type="button"
                        size="giant"
                        label="Limpiar"
                        icon={<RotateCcwIcon size={16} />}
                        onClick={handleClear}
                        disabled={isSearching}
                        className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
                     />
                  )}
               </div>
            </form>

            <ScrollArea contentClassName="max-h-[calc(100dvh-18rem)] pb-2 pr-1">
               <div className="flex flex-col gap-4">
                  {errorMessage && (
                     <Alert
                        variant="error"
                        title="Colaborador no encontrado"
                        description={errorMessage}
                     />
                  )}

                  {!collaborator && !errorMessage && !isSearching && (
                     <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center dark:border-neutral-700 dark:bg-neutral-800/30">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-neutral-800 dark:text-slate-400">
                           <UserIcon size={20} />
                        </div>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                           Ingresa el número de cédula y presiona «Buscar»
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                           Se mostrará el detalle del colaborador para confirmar su selección.
                        </p>
                     </div>
                  )}

                  {collaborator && (
                     <div className="flex flex-col gap-4">
                        <SectionHeader
                           title="Información del colaborador"
                           subtitle="Datos personales e identificación del colaborador."
                           hasBorder
                        >
                           <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              <DetailField
                                 compact
                                 label="Colaborador"
                                 value={collaborator.full_name || "—"}
                                 description={jobPosition !== "—" ? jobPosition : undefined}
                                 avatar={
                                    collaborator.full_name
                                       ? {
                                            pictureUrl: collaborator.profile_picture_url,
                                            label: collaborator.full_name,
                                         }
                                       : undefined
                                 }
                                 icon={
                                    collaborator.full_name ? undefined : (
                                       <UserIcon size={16} className={ICON_CLASS} aria-hidden />
                                    )
                                 }
                                 containerClass="sm:col-span-2 lg:col-span-1"
                              />
                              <DetailField
                                 compact
                                 label="Código"
                                 value={collaborator.collaborator_code || "—"}
                                 icon={<HashIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Cédula"
                                 value={formattedIdentification}
                                 icon={<IdCardIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              {email && (
                                 <DetailField
                                    compact
                                    label="Correo"
                                    value={email}
                                    icon={<MailIcon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              )}
                              {phone && (
                                 <DetailField
                                    compact
                                    label="Teléfono"
                                    value={phone}
                                    icon={<PhoneIcon size={16} className={ICON_CLASS} aria-hidden />}
                                 />
                              )}
                           </div>
                        </SectionHeader>

                        <SectionHeader
                           title="Ubicación laboral"
                           subtitle="Sucursal, área, centro de costo y puesto asignado."
                           hasBorder
                        >
                           <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              <DetailField
                                 compact
                                 label="Sucursal"
                                 value={branchCode || branchName || "—"}
                                 description={branchCode && branchName ? branchName : undefined}
                                 icon={<Building2Icon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Área / Centro de costo"
                                 value={collaborator.working_information?.work_area || "—"}
                                 description={
                                    collaborator.working_information?.cost_center ||
                                    "Sin centro de costo"
                                 }
                                 icon={<LayersIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                              <DetailField
                                 compact
                                 label="Cargo / Puesto"
                                 value={jobPosition}
                                 icon={<BriefcaseIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                           </div>
                        </SectionHeader>
                     </div>
                  )}
               </div>
            </ScrollArea>

            <div className="shrink-0 border-t border-slate-200 pt-3 dark:border-neutral-700 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
               <Button
                  type="button"
                  size="giant"
                  label="Cancelar"
                  onClick={onClose}
                  disabled={isSearching}
                  className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
               />
               <Button
                  type="button"
                  size="giant"
                  label={isAlreadySelected ? "Colaborador seleccionado" : "Seleccionar colaborador"}
                  onClick={handleConfirmSelection}
                  disabled={!collaborator || isSearching}
                  className="w-full! sm:w-auto! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
               />
            </div>
         </div>
      </Modal>
   );
};
