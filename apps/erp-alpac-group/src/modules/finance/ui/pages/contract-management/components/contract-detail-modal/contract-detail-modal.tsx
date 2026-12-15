import { useEffect, useMemo } from "react";
import { Badges, Button, Modal } from "@alpac/design-system";
import {
  Building2,
  CalendarClock,
  Download,
  FileSignature,
  FileWarning,
} from "lucide-react";

import { formatDate } from "@app/shared/utils/string.utils";
import {
  CONTRACT_PAYMENT_FREQUENCY_LABELS,
} from "@app/modules/finance/domain/enums/contract-payment-frequency.enum";
import {
  CONTRACT_STATUS_BADGE_CLASS,
  CONTRACT_STATUS_LABELS,
} from "@app/modules/finance/domain/enums/contract-status.enum";
import {
  CONTRACT_AUTHORIZATION_BADGE_CLASS,
  CONTRACT_AUTHORIZATION_LABELS,
} from "@app/modules/finance/domain/enums/contract-authorization-status.enum";
import { resolveContractStatus } from "@app/modules/finance/domain/utils/contract-status.util";
import {
  downloadContractFile,
  formatContractAmount,
  formatFileSize,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-pdf.utils";
import {
  formatContractProduct,
  formatContractTons,
} from "@app/modules/finance/ui/pages/contract-management/utils/contract-management.utils";

import type { ContractDto } from "@app/modules/finance/domain/ApiContract/responses/contract-responses/get-contracts.response";

interface ContractDetailModalProps {
  isOpen: boolean;
  contract: ContractDto | null;
  fileBlob: Blob | null;
  isLoadingFile?: boolean;
  onClose: () => void;
}

const DetailItem = function ({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="text-sm text-slate-800 dark:text-slate-100">
        {value || "—"}
      </span>
    </div>
  );
};

export const ContractDetailModal = function ({
  isOpen,
  contract,
  fileBlob,
  isLoadingFile = false,
  onClose,
}: ContractDetailModalProps) {
  const fileUrl = useMemo(
    () => (fileBlob ? URL.createObjectURL(fileBlob) : null),
    [fileBlob],
  );

  useEffect(
    () => () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    },
    [fileUrl],
  );

  if (!contract) return null;

  const status = resolveContractStatus(contract);
  const authStatus = contract.authorization_status ?? "draft";
  const previewUrl = fileUrl ?? contract.document?.file_url ?? null;

  const handleDownload = () => {
    if (!fileBlob) return;
    downloadContractFile(
      fileBlob,
      contract.document?.file_name ?? `${contract.contract_number}.pdf`,
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      variant="default"
      title=""
      panelClassName="max-w-[1000px]! rounded-2xl! overflow-hidden"
      contentClassName="px-0!"
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-4 border-b border-slate-200 px-8 py-6 dark:border-neutral-700">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-alpac-primary-100 text-alpac-primary-700 dark:bg-alpac-primary-900/40 dark:text-alpac-primary-300">
            <FileSignature size={32} strokeWidth={1.8} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="m-0! text-[26px]! font-semibold! tracking-tight text-slate-900 dark:text-white">
                {contract.contract_number}
              </h2>
              <Badges
                label={CONTRACT_STATUS_LABELS[status]}
                color="transparent"
                className={CONTRACT_STATUS_BADGE_CLASS[status]}
              />
              <Badges
                label={CONTRACT_AUTHORIZATION_LABELS[authStatus]}
                color="transparent"
                className={CONTRACT_AUTHORIZATION_BADGE_CLASS[authStatus]}
              />
              {contract.is_sublease && (
                <Badges
                  label="Subarriendo"
                  color="transparent"
                  className="bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                />
              )}
            </div>
            <p className="m-0! mt-1! flex items-center gap-2 text-sm! text-slate-500 dark:text-slate-400">
              <Building2 size={14} /> {contract.customer_name}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 px-8 py-6 md:grid-cols-3">
          <DetailItem
            label="Bodega"
            value={contract.warehouse_name?.trim() || "—"}
          />
          <DetailItem
            label="Producto a almacenar"
            value={formatContractProduct(
              contract.product_to_store,
              contract.product_presentation,
            )}
          />
          <DetailItem
            label="Toneladas a recibir"
            value={formatContractTons(contract.tons_to_receive)}
          />
          <DetailItem
            label="Vigencia"
            value={`${formatDate(contract.start_date)} - ${formatDate(
              contract.end_date,
            )}`}
          />
          <DetailItem
            label="Monto"
            value={formatContractAmount(contract.amount, contract.currency)}
          />
          <DetailItem
            label="Frecuencia de pago"
            value={
              CONTRACT_PAYMENT_FREQUENCY_LABELS[contract.payment_frequency]
            }
          />
          <DetailItem
            label="Documento"
            value={
              contract.document
                ? `${contract.document.file_name} (${formatFileSize(
                    contract.document.size_bytes,
                  )})`
                : "Sin documento"
            }
          />
          {contract.notes && (
            <div className="col-span-2 md:col-span-3">
              <DetailItem label="Observaciones" value={contract.notes} />
            </div>
          )}
          {contract.authorization_notes && (
            <div className="col-span-2 md:col-span-3">
              <DetailItem
                label="Observación de autorización"
                value={contract.authorization_notes}
              />
            </div>
          )}
        </div>

        <div className="px-8 pb-6">
          <div className="flex items-center justify-between gap-3 pb-3">
            <h3 className="m-0! flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <CalendarClock size={16} className="text-slate-400" /> Vista previa
              del contrato
            </h3>

            <Button
              type="button"
              size="small"
              icon={<Download size={15} />}
              label="Descargar PDF"
              disabled={!fileBlob}
              onClick={handleDownload}
              className="text-[13px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
            />
          </div>

          {isLoadingFile ? (
            <div className="flex h-[45vh] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-[#1f232b] dark:text-slate-400">
              Cargando documento...
            </div>
          ) : previewUrl ? (
            <iframe
              title={`Contrato ${contract.contract_number}`}
              src={previewUrl}
              className="h-[45vh] w-full rounded-lg border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="flex h-[45vh] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-600 dark:bg-[#1f232b] dark:text-slate-400">
              <FileWarning size={28} />
              No se pudo cargar el PDF del contrato.
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4 dark:border-neutral-700">
          <Button
            type="button"
            size="giant"
            label="Cerrar"
            onClick={onClose}
            className="w-full sm:w-auto! text-[15px]! rounded-xl! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
          />
        </div>
      </div>
    </Modal>
  );
};
