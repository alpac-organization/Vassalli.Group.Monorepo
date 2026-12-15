import { useCallback, useMemo, useRef, useState } from "react";
import { m } from "framer-motion";
import { CheckCircle2, Download, UploadCloud, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  Breadcrumb,
  Button,
  SectionHeader,
  useTheme,
} from "@alpac/design-system";

import { ModuleEnum } from "@app/core/enums/module.enum";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { FileUploader } from "@app/shared/components/file-uploader/file-uploader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useContracts } from "@app/modules/finance/ui/hooks/useContracts";
import {
  formatContractProduct,
  formatContractTons,
  getAuthorizedReceptionContracts,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";
import { useAuthorizedDrivers } from "@app/modules/warehouse/ui/warehouse-corinto/hooks/useAuthorizedDrivers";
import { downloadDriverAuthorizationTemplate } from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-authorization.template";
import { getAuthorizedDriversSummary } from "@app/modules/warehouse/ui/warehouse-corinto/utils/driver-access.mapping";

import { AuthorizedReceptions } from "./components/authorized-receptions/authorized-receptions";
import { ImportPreview } from "./components/import-preview/import-preview";
import { SavedList } from "./components/saved-list/saved-list";
import {
  cardClassName,
  secondaryButtonClass,
} from "./utils/drivers-upload.styles";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";
import type { DriverAuthorizationParseResult } from "@app/modules/warehouse/ui/warehouse-corinto/types/driver-authorization.types";

export const DriversUploadPage = function () {
  const navigate = useNavigate();
  const { baseUrl } = useBaseUrl();
  const { companyId, moduleBasePath } = useUserStore();
  const { urlImage, neutralUrlImage } = useCompanyStore();
  const { theme } = useTheme();
  const { AlertComponent, handleRequestError, handleRequestSuccess, handleRequestWarning } =
    useAlertState();
  const { GetContracts } = useContracts();

  const {
    list,
    parseFile,
    SaveAuthorizedDrivers,
    ClearAuthorizedDrivers,
    isLoading,
    source,
  } = useAuthorizedDrivers();

  const contractsQuery = GetContracts({
    company_id: companyId,
    module_code: ModuleEnum.FINANCE,
  });

  const authorizedContracts = useMemo(
    () => getAuthorizedReceptionContracts(contractsQuery.data?.data ?? []),
    [contractsQuery.data?.data],
  );

  const [selectedContractId, setSelectedContractId] = useState<string | null>(
    null,
  );
  const uploaderSectionRef = useRef<HTMLDivElement | null>(null);

  const selectedContract = useMemo(
    () =>
      authorizedContracts.find(
        (contract) => contract.contract_id === selectedContractId,
      ) ?? null,
    [authorizedContracts, selectedContractId],
  );

  const handleSelectContract = useCallback((contract: ContractDto) => {
    setSelectedContractId(contract.contract_id);
    uploaderSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, []);

  const [parseResult, setParseResult] =
    useState<DriverAuthorizationParseResult | null>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

  const resetUploader = useCallback(() => {
    setParseResult(null);
    setSelectedFileName("");
    setUploaderKey((current) => current + 1);
  }, []);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setSelectedFileName(file.name);
      setParseResult(null);
      setIsParsing(true);

      try {
        const result = await parseFile(file);
        setParseResult(result);

        if (result.records.length === 0) {
          handleRequestError(
            "El archivo no contiene filas válidas. Revisa el detalle de los errores.",
            "Sin filas válidas",
          );
          return;
        }

        if (result.errors.length > 0) {
          handleRequestWarning(
            `Se importarán ${result.records.length} fila(s) válidas y se omitirán ${result.errors.length} con error.`,
            "Archivo procesado con observaciones",
          );
          return;
        }

        handleRequestSuccess(
          `El archivo contiene ${result.records.length} fila(s) válidas y está listo para guardar.`,
          "Archivo procesado",
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "No se pudo leer el archivo. Verifica que sea un Excel válido.";

        resetUploader();
        handleRequestError(message, "No se pudo leer el archivo");
      } finally {
        setIsParsing(false);
      }
    },
    [handleRequestError, handleRequestSuccess, handleRequestWarning, parseFile, resetUploader],
  );

  const handleDiscard = useCallback(() => {
    resetUploader();
  }, [resetUploader]);

  const handleSave = useCallback(async () => {
    if (!parseResult || parseResult.records.length === 0) return;

    const saved = getAuthorizedDriversSummary(parseResult.records);

    try {
      await SaveAuthorizedDrivers.mutateAsync({
        file_name: selectedFileName,
        records: parseResult.records,
        contract_context: selectedContract
          ? {
              contract_id: selectedContract.contract_id,
              contract_number: selectedContract.contract_number,
              client_name: selectedContract.customer_name,
              warehouse_name: selectedContract.warehouse_name?.trim() || "",
              product_label: formatContractProduct(
                selectedContract.product_to_store,
                selectedContract.product_presentation,
              ),
              tons_to_receive: selectedContract.tons_to_receive ?? null,
            }
          : null,
      });

      resetUploader();
      handleRequestSuccess(
        `Se guardaron ${saved.total} conductor(es): ${saved.active} activo(s) ya están disponibles en control de acceso${
          saved.blocked > 0
            ? ` y ${saved.blocked} bloqueado(s) se muestran allí sin opciones de llegada/salida`
            : ""
        }.`,
        "Lista guardada",
      );
      navigate(`${baseUrl}/${moduleBasePath}/access`);
    } catch (error) {
      handleRequestError(error, "No se pudo guardar la lista");
    }
  }, [
    SaveAuthorizedDrivers,
    baseUrl,
    handleRequestError,
    handleRequestSuccess,
    moduleBasePath,
    navigate,
    parseResult,
    resetUploader,
    selectedContract,
    selectedFileName,
  ]);

  const handleDeleteList = useCallback(async () => {
    try {
      await ClearAuthorizedDrivers.mutateAsync();
      setIsDeleteOpen(false);
      handleRequestSuccess("La lista cargada fue eliminada.", "Lista eliminada");
    } catch (error) {
      handleRequestError(error, "No se pudo eliminar la lista");
    }
  }, [ClearAuthorizedDrivers, handleRequestError, handleRequestSuccess]);

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4"
    >
      <div className="flex min-w-0 justify-start overflow-x-auto">
        <Breadcrumb
          items={[
            {
              label: "Dashboard",
              url: `${baseUrl}/`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Almacén",
              url: `${baseUrl}/${moduleBasePath}`,
              onClick: (url) => navigate(url),
            },
            {
              label: "Subir lista de conductores",
              url: `${baseUrl}/${moduleBasePath}/drivers-upload`,
            },
          ]}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SectionHeader
          title="Subir lista de conductores"
          subtitle="Carga el Excel que envían los clientes que rentan la bodega. Se validará cada fila antes de guardar la lista."
          logoImage={activeLogo}
        />

        <Button
          type="button"
          size="medium"
          icon={<Download size={15} />}
          label="Descargar plantilla"
          className={secondaryButtonClass}
          onClick={downloadDriverAuthorizationTemplate}
        />
      </div>

      {source === "local" && (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Modo local: la lista se comparte solo dentro de este navegador. Para
          que aparezca en equipos distintos, configura el API de almacén.
        </p>
      )}

      <AuthorizedReceptions
        contracts={authorizedContracts}
        isLoading={contractsQuery.isLoading}
        selectedContractId={selectedContract?.contract_id ?? null}
        loadedContractId={list?.contract_context?.contract_id ?? null}
        onSelectContract={handleSelectContract}
      />

      <div
        ref={uploaderSectionRef}
        className={`flex flex-col gap-3 ${cardClassName}`}
      >
        <div className="flex flex-col gap-1">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100">
            <UploadCloud size={18} />
            Cargar archivo del cliente
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Formatos permitidos: Excel (.xlsx, .xls).
          </p>
        </div>

        {selectedContract && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-emerald-950 dark:border-emerald-700/70 dark:bg-emerald-900/25 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>
                Recepción seleccionada:{" "}
                <strong>{selectedContract.contract_number}</strong> · Cliente{" "}
                <strong>{selectedContract.customer_name}</strong> ·{" "}
                <strong>
                  {formatContractTons(selectedContract.tons_to_receive)}
                </strong>{" "}
                de{" "}
                <strong>
                  {formatContractProduct(
                    selectedContract.product_to_store,
                    selectedContract.product_presentation,
                  )}
                </strong>{" "}
                en{" "}
                <strong>
                  {selectedContract.warehouse_name?.trim() || "Sin bodega"}
                </strong>
                .
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedContractId(null)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:text-emerald-200 dark:hover:bg-emerald-800/40"
            >
              <X size={13} /> Quitar
            </button>
          </div>
        )}

        <FileUploader
          key={uploaderKey}
          title="Arrastra el Excel aquí o haz clic para seleccionar"
          extensions={["xlsx", "xls"]}
          readySubmitLabel="Guardar conductores"
          onFileSelect={handleFileSelect}
          onFileRemove={resetUploader}
        />

        {isParsing && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Procesando archivo...
          </p>
        )}
      </div>

      {parseResult && (
        <ImportPreview
          fileName={selectedFileName}
          result={parseResult}
          onSave={handleSave}
          onDiscard={handleDiscard}
          isSaving={SaveAuthorizedDrivers.isPending}
        />
      )}

      {isLoading ? (
        <div
          className={`${cardClassName} text-sm text-slate-500 dark:text-slate-400`}
        >
          Cargando lista de conductores...
        </div>
      ) : list ? (
        <SavedList list={list} onDelete={() => setIsDeleteOpen(true)} />
      ) : (
        <div className={`${cardClassName} text-sm text-slate-500 dark:text-slate-400`}>
          Aún no se ha cargado ninguna lista de conductores. Descarga la
          plantilla, pide al cliente que la complete y súbela aquí.
        </div>
      )}

      <ConfirmModal
        isOpen={isDeleteOpen}
        type="DELETE"
        title={`¿Eliminar la lista cargada "${list?.file_name ?? ""}"? Esta acción no se puede deshacer.`}
        buttonActionLabel="Eliminar lista"
        buttonActionClass="text-[15px]! rounded-md! text-white! bg-red-700! dark:bg-red-800!"
        buttonCancelClass={secondaryButtonClass}
        onClose={() => setIsDeleteOpen(false)}
        handleFinalAction={handleDeleteList}
      />

      {AlertComponent}
    </m.div>
  );
};
