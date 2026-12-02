import { StyleSheet } from "@react-pdf/renderer";

export const inventoryEntryPdfStyles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingHorizontal: 28,
    paddingBottom: 44,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerSide: {
    width: 90,
  },
  headerRight: {
    width: 90,
    alignItems: "flex-end",
  },
  logo: {
    width: 72,
    height: 40,
    objectFit: "contain",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  companyName: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },
  title: {
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 2,
    color: "#0f172a",
  },
  codeBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#f1f5f9",
    borderRadius: 4,
    border: "1px solid #cbd5e1",
    fontSize: 9,
    fontWeight: "bold",
    color: "#0f172a",
  },
  headerMetaLabel: {
    fontSize: 8,
    color: "#64748b",
  },
  headerMetaValue: {
    fontSize: 8.5,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 1,
  },
  divider: {
    borderBottom: "1px solid #cbd5e1",
    marginVertical: 6,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontWeight: "bold",
    marginTop: 6,
    marginBottom: 6,
    color: "#0f172a",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  fieldThird: {
    width: "31.5%",
    marginBottom: 5,
  },
  fieldHalf: {
    width: "48.5%",
    marginBottom: 5,
  },
  label: {
    fontSize: 8.5,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 1.5,
  },
  value: {
    fontSize: 9.5,
    color: "#0f172a",
  },
  subValue: {
    fontSize: 8,
    color: "#64748b",
    marginTop: 1,
  },
  table: {
    marginTop: 4,
    border: "1px solid #cbd5e1",
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    borderBottom: "1px solid #cbd5e1",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: 4,
  },
  tableRowAlt: {
    flexDirection: "row",
    backgroundColor: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: 4,
  },
  totalsRow: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 2,
  },
  tableCell: {
    paddingVertical: 5,
    paddingHorizontal: 5,
    fontSize: 8.5,
  },
  headerCell: {
    fontWeight: "bold",
    color: "#0f172a",
  },
  colIndex: {
    width: "6%",
    textAlign: "center",
  },
  colCode: {
    width: "14%",
  },
  colProduct: {
    width: "28%",
  },
  colCostCenter: {
    width: "16%",
  },
  colQty: {
    width: "11%",
    textAlign: "right",
  },
  colUnitPrice: {
    width: "12.5%",
    textAlign: "right",
  },
  colTotal: {
    width: "12.5%",
    textAlign: "right",
  },
  totalsLabelCell: {
    width: "87.5%",
    paddingVertical: 6,
    paddingHorizontal: 6,
    fontSize: 9.5,
    fontWeight: "bold",
    textAlign: "right",
    color: "#0f172a",
  },
  totalsValueCell: {
    width: "12.5%",
    paddingVertical: 6,
    paddingHorizontal: 5,
    fontSize: 9.5,
    fontWeight: "bold",
    textAlign: "right",
    color: "#0f172a",
  },
  observationsBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 4,
  },
  observationsLabel: {
    fontSize: 8.5,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 3,
  },
  signaturesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 52,
    gap: 20,
  },
  signatureBlock: {
    width: "30%",
    alignItems: "center",
  },
  signatureLine: {
    width: "100%",
    borderBottom: "1px solid #94a3b8",
    height: 1,
    marginBottom: 4,
  },
  signatureName: {
    fontSize: 9.5,
    fontWeight: "bold",
    marginBottom: 2,
    textAlign: "center",
    color: "#0f172a",
  },
  signatureLabel: {
    fontSize: 8.5,
    color: "#475569",
    textAlign: "center",
  },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 28,
    right: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#64748b",
  },
});
