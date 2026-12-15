import React from "react";
import { Document, Page, View, Text, Image } from "@react-pdf/renderer";
import { styles } from "./utils/employee-receivables.styles";
import type { EmployeeReceivablesReport } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { formatDate } from "@app/shared/utils/string.utils";

export interface EmployeeReceivableItem {
  codigo: string;
  nombre: string;
  cargo: string;
  monto: number;
  monedaOriginal: string;
  noCuotasQuincenal: number;
  cuotasPagadas: number;
  cuotasPendientes: number;
  dolares: {
    cuotasPagadas: number;
    montoCuotas: number;
    cuotasPendientes: number;
  } | null; 
  cordobas: {
    cuotasPagadas: number;
    montoCuotas: number;
    cuotasPendientes: number;
  };
}

interface EmployeeReceivablesPdfDocumentProps {
  data: EmployeeReceivableItem[];
  totals: EmployeeReceivablesReport["totals"];
  exchangeRate?: number | null;
  exchangeRateDate?: string | null;
  companyName: string;
  preparedBy?: {
    name: string;
    role?: string;
  };
  preparedSignatureImageSrc?: string;
  logoUrl?: string;
}

export const EmployeeReceivablesPdfDocument: React.FC<
  EmployeeReceivablesPdfDocumentProps
> = ({
  data,
  totals,
  exchangeRate,
  exchangeRateDate,
  companyName,
  preparedBy,
  preparedSignatureImageSrc,
  logoUrl,
}) => {
  const formatNumber = (value: number) => {
    if (!value || value === 0) return "";
    return value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <Document>
      <Page size="LETTER" orientation="landscape" style={styles.page}>
        <View style={styles.headerContainer}>
          {logoUrl && <Image src={logoUrl} style={styles.logo} />}
          <View style={styles.headerTextBlock}>
            <Text style={styles.title}>{companyName}</Text>
            <Text style={styles.title}>Saldos por Cobrar a Empleados</Text>
            {exchangeRate != null ? (
              <Text style={styles.cellHeader}>
                Tasa de cambio: C$ {exchangeRate}
                {exchangeRateDate ? ` (${formatDate(exchangeRateDate)})` : ""}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.headerGroupRow}>
          <View style={styles.colEmptyGroup}></View>
          <View style={styles.colGroupDolares}>
            <Text style={styles.cellHeader}>DOLARES</Text>
          </View>
          <View style={styles.colGroupCordobas}>
            <Text style={styles.cellHeader}>CORDOBAS</Text>
          </View>
        </View>

        <View style={styles.tableHeaderRow}>
          <View style={styles.colCode}>
            <Text style={styles.cellHeader}>Codigo</Text>
          </View>
          <View style={styles.colLarge}>
            <Text style={styles.cellHeader}>Nombre del Empleado</Text>
          </View>
          <View style={styles.colLarge}>
            <Text style={styles.cellHeader}>Cargo</Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Monto</Text>
          </View>
          <View style={styles.colSmall}>
            <Text style={styles.cellHeader}>Moneda Original</Text>
          </View>
          <View style={styles.colSmall}>
            <Text style={styles.cellHeader}>No Cuotas Quincenal</Text>
          </View>
          <View style={styles.colSmall}>
            <Text style={styles.cellHeader}>Cuotas Pagadas</Text>
          </View>
          <View style={styles.colSmall}>
            <Text style={styles.cellHeader}>Cuotas Pendientes</Text>
          </View>

          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Cuotas Pagadas</Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Monto Cuotas</Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Cuotas Pendientes</Text>
          </View>

          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Cuotas Pagadas</Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Monto Cuotas</Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.cellHeader}>Cuotas Pendientes</Text>
          </View>
        </View>

        {data.map((item, index) => (
          <View key={index} style={styles.tableRow}>
            <View style={styles.colCode}>
              <Text style={styles.cellCenter}>{item.codigo}</Text>
            </View>
            <View style={styles.colLarge}>
              <Text style={styles.cellLeft}>{item.nombre}</Text>
            </View>
            <View style={styles.colLarge}>
              <Text style={styles.cellLeft}>{item.cargo}</Text>
            </View>
            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>{formatNumber(item.monto)}</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.cellCenter}>{item.monedaOriginal}</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.cellCenter}>{item.noCuotasQuincenal}</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.cellCenter}>{item.cuotasPagadas}</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.cellCenter}>{item.cuotasPendientes}</Text>
            </View>

            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {item.dolares ? formatNumber(item.dolares.cuotasPagadas) : "—"}
              </Text>
            </View>
            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {item.dolares ? formatNumber(item.dolares.montoCuotas) : "—"}
              </Text>
            </View>
            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {item.dolares ? formatNumber(item.dolares.cuotasPendientes) : "—"}
              </Text>
            </View>

            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {formatNumber(item.cordobas.cuotasPagadas)}
              </Text>
            </View>
            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {formatNumber(item.cordobas.montoCuotas)}
              </Text>
            </View>
            <View style={styles.colMedium}>
              <Text style={styles.cellRight}>
                {formatNumber(item.cordobas.cuotasPendientes)}
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.globalTotalRow}>
          <View style={styles.colEmptyGroup}>
            <Text style={[styles.cellHeader, { textAlign: "left" }]}>
              Totales
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.dollars.amount_paid)}
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.dollars.installment)}
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.dollars.balance)}
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.cordobas.amount_paid)}
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.cordobas.installment)}
            </Text>
          </View>
          <View style={styles.colMedium}>
            <Text style={styles.globalTotalCellRight}>
              {formatNumber(totals.cordobas.balance)}
            </Text>
          </View>
        </View>

        <View style={styles.signatureContainer}>
          <View style={styles.signatureBlock}>
            {preparedSignatureImageSrc && (
              <Image
                src={preparedSignatureImageSrc}
                style={styles.signatureImage}
              />
            )}
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>
              Elaborado por : {preparedBy?.name || "Lic Aracelly Guillen"}
            </Text>
            <Text style={styles.signatureRole}>
              {preparedBy?.role || "Responsable de Talento Humano"}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};
