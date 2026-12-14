import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

import { EntryStatus } from "@app/core/enums/entry-status.enum";
import { EntryTypeEnum } from "@app/core/enums/entry-type.enum";
import type {
  InventoryEntryDetail,
  InventoryEntryItemDetail,
} from "@app/modules/Inventory/domain/api-contract/responses/inventory-entries.response";
import { formatBranchDisplay } from "@app/shared/utils/branch-display.utils";

import { getItemTotal } from "../../components/entradas-detail-modal/entradas-detail-modal.columns";
import {
  EMPTY_VALUE,
  displayText,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatQuantity,
} from "../../components/entradas-detail-modal/entradas-detail-modal.utils";
import { inventoryEntryPdfStyles as styles } from "./inventory-entry-pdf.styles";

export interface InventoryEntryPdfProps {
  detail: InventoryEntryDetail;
  logoUrl?: string | null;
}

const USD_FORMATTER = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatUsd = (amount: number): string =>
  `$ ${USD_FORMATTER.format(Number(amount) || 0)} USD`;

const resolveItemCostCenter = (
  item: InventoryEntryItemDetail,
  fallbackName?: string | null,
): string => {
  const info = item.cost_center_information;
  const name = info?.cost_center_name ?? fallbackName ?? null;
  const code =
    info?.cost_center_code !== null && info?.cost_center_code !== undefined
      ? String(info.cost_center_code)
      : null;

  return name?.trim() || code?.trim() || EMPTY_VALUE;
};

const resolveDesignatedCostCenters = (detail: InventoryEntryDetail): string => {
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const item of detail.items ?? []) {
    const info = item.cost_center_information;
    const name = info?.cost_center_name ?? null;
    const code =
      info?.cost_center_code !== null && info?.cost_center_code !== undefined
        ? String(info.cost_center_code)
        : null;
    const label = name?.trim() || code?.trim();

    if (label && !seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }

  if (labels.length === 0 && detail.cost_center_information) {
    const fallback =
      detail.cost_center_information.cost_center_name?.trim() ||
      String(detail.cost_center_information.cost_center_code ?? "").trim();
    if (fallback) {
      labels.push(fallback);
    }
  }

  return labels.length > 0 ? labels.join(" · ") : EMPTY_VALUE;
};

export function InventoryEntryPDF({ detail, logoUrl }: InventoryEntryPdfProps) {
  const entryCode = detail.code?.toUpperCase() || EMPTY_VALUE;
  const statusLabel = EntryStatus[detail.entry_status]?.label ?? detail.entry_status;
  const entryTypeLabel = EntryTypeEnum[detail.entry_type]?.label ?? detail.entry_type;

  const branchDisplay = formatBranchDisplay(detail.branch_information, EMPTY_VALUE);
  const companyTitle =
    detail.branch_information?.company_alias?.trim() || "ALPAC";
  const workAreaName = displayText(detail.work_area_information?.work_area_name);
  const costCentersLabel = resolveDesignatedCostCenters(detail);

  const purchaseRequest = detail.purchase_request_information;
  const requestCode =
    purchaseRequest?.code?.toUpperCase() ||
    detail.purchase_request_code?.toUpperCase() ||
    EMPTY_VALUE;
  const purchaseOrderCode = detail.purchase_order_code?.toUpperCase() || EMPTY_VALUE;
  const requesterName = displayText(
    purchaseRequest?.creator_user_information?.fullname,
  );
  const processedByName = displayText(
    detail.processed_by_user_information?.fullname ??
      detail.processed_by_user_name ??
      detail.approved_by_user_information?.fullname ??
      detail.approved_by_user_name,
  );
  const registeredByName = displayText(
    detail.registered_by_user_information?.fullname ?? detail.registered_by_user_name,
  );

  const items = detail.items ?? [];
  const entryTotal = items.reduce((sum, item) => sum + getItemTotal(item), 0);
  const fallbackCostCenterName = detail.cost_center_information?.cost_center_name;
  const printedAt = formatDateTime(new Date().toISOString());

  return (
    <Document title={`Entrada ${entryCode !== EMPTY_VALUE ? entryCode : "inventario"}.pdf`}>
      <Page size="LEGAL" style={styles.page} wrap>
        <View style={styles.header} wrap={false}>
          <View style={styles.headerSide}>
            {logoUrl ? <Image src={logoUrl} style={styles.logo} /> : null}
          </View>

          <View style={styles.headerCenter}>
            <Text style={styles.companyName}>{companyTitle}</Text>
            <Text style={styles.title}>ENTRADA DE INVENTARIO</Text>
            <Text style={styles.codeBadge}>{entryCode}</Text>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.headerMetaLabel}>Impreso el</Text>
            <Text style={styles.headerMetaValue}>{printedAt}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Información general</Text>
        <View style={styles.grid}>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Código de entrada</Text>
            <Text style={styles.value}>{entryCode}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Estado</Text>
            <Text style={styles.value}>{statusLabel}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Tipo de entrada</Text>
            <Text style={styles.value}>{entryTypeLabel}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Requisición asociada</Text>
            <Text style={styles.value}>{requestCode}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Orden de compra</Text>
            <Text style={styles.value}>{purchaseOrderCode}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Solicitante</Text>
            <Text style={styles.value}>{requesterName}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Sucursal</Text>
            <Text style={styles.value}>{branchDisplay.primary}</Text>
            {branchDisplay.secondary ? (
              <Text style={styles.subValue}>{branchDisplay.secondary}</Text>
            ) : null}
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Área de trabajo</Text>
            <Text style={styles.value}>{workAreaName}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Centro(s) de costo destino</Text>
            <Text style={styles.value}>{costCentersLabel}</Text>
          </View>

          <View style={styles.fieldThird}>
            <Text style={styles.label}>Fecha de creación</Text>
            <Text style={styles.value}>{formatDateTime(detail.created_at)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Fecha de recepción</Text>
            <Text style={styles.value}>
              {formatDateTime(detail.registered_at ?? detail.created_at)}
            </Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Recibido por</Text>
            <Text style={styles.value}>{registeredByName}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Proveedor y facturación</Text>
        <View style={styles.grid}>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Proveedor</Text>
            <Text style={styles.value}>{displayText(detail.supplier_name)}</Text>
          </View>
          {detail.supplier_identification ? (
            <View style={styles.fieldThird}>
              <Text style={styles.label}>Identificación proveedor</Text>
              <Text style={styles.value}>{displayText(detail.supplier_identification)}</Text>
            </View>
          ) : null}
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Número de factura (FT#)</Text>
            <Text style={styles.value}>{displayText(detail.invoice_number)}</Text>
          </View>
          <View style={styles.fieldThird}>
            <Text style={styles.label}>Fecha de factura</Text>
            <Text style={styles.value}>{formatDate(detail.invoice_date)}</Text>
          </View>
          {detail.exchange_rate_applied ? (
            <View style={styles.fieldThird}>
              <Text style={styles.label}>Tasa de cambio oficial</Text>
              <Text style={styles.value}>
                {formatCurrency(detail.exchange_rate_applied)}
              </Text>
              {detail.exchange_rate_date ? (
                <Text style={styles.subValue}>
                  Fecha TC: {formatDate(detail.exchange_rate_date)}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Artículos ingresados a inventario</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader} wrap={false}>
            <Text style={[styles.tableCell, styles.headerCell, styles.colCode]}>Código</Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colProduct]}>Producto</Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colCostCenter]}>
              Centro de costo
            </Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colQty]}>Cantidad</Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colUnitPrice]}>
              Costo unit.
            </Text>
            <Text style={[styles.tableCell, styles.headerCell, styles.colTotal]}>Total</Text>
          </View>

          {items.length === 0 ? (
            <View style={styles.tableRow} wrap={false}>
              <Text style={styles.tableCell}>Sin artículos registrados.</Text>
            </View>
          ) : (
            items.map((item, index) => {
              const showUsdReference =
                item.currency === "USD" && item.original_unit_price != null;

              return (
                <View
                  key={item.purchase_order_item_id ?? `${item.product_id}-${index}`}
                  style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
                  wrap={false}
                >
                  <Text style={[styles.tableCell, styles.colCode]}>
                    {item.product_code?.toUpperCase() || EMPTY_VALUE}
                  </Text>
                  <Text style={[styles.tableCell, styles.colProduct]}>
                    {displayText(item.product_name)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colCostCenter]}>
                    {resolveItemCostCenter(item, fallbackCostCenterName)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colQty]}>
                    {formatQuantity(
                      item.quantity,
                      item.unit_measure_symbol ?? item.unit_measure_name,
                    )}
                  </Text>
                  <View style={[styles.tableCell, styles.colUnitPrice]}>
                    <Text>{formatCurrency(item.unit_price)}</Text>
                    {showUsdReference ? (
                      <Text style={styles.subValue}>
                        ({formatUsd(item.original_unit_price!)})
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.tableCell, styles.colTotal]}>
                    {formatCurrency(getItemTotal(item))}
                  </Text>
                </View>
              );
            })
          )}

          {items.length > 0 ? (
            <View style={styles.totalsRow} wrap={false}>
              <Text style={styles.totalsLabelCell}>Total de la entrada</Text>
              <Text style={styles.totalsValueCell}>{formatCurrency(entryTotal)}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.observationsBox} wrap={false}>
          <Text style={styles.observationsLabel}>
            {detail.entry_status === "CancelEntry"
              ? "MOTIVO DE ANULACIÓN / OBSERVACIONES"
              : "OBSERVACIONES DE RECEPCIÓN"}
          </Text>
          <Text style={styles.value}>
            {(detail.entry_status === "CancelEntry"
              ? purchaseRequest?.annulment_reason?.trim() ||
                detail.observations?.trim()
              : detail.observations?.trim()) || "Sin observaciones."}
          </Text>
        </View>

        <View style={styles.signaturesRow} wrap={false}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>{processedByName}</Text>
            <Text style={styles.signatureLabel}>
              Solicitante: Gestión de Compra / Administrador.
            </Text>
          </View>

          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>{registeredByName}</Text>
            <Text style={styles.signatureLabel}>
              Recibido en Bodega: Responsable de Inventario.
            </Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Documento generado para impresión</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
