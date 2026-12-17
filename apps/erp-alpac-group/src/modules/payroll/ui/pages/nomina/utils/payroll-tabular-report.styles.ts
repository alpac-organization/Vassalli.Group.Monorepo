import { StyleSheet } from "@react-pdf/renderer";

export const tabularReportStyles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 24,
    paddingHorizontal: 20,
    fontSize: 8,
    fontFamily: "Helvetica",
    color: "#1F2937",
  },
  headerContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 90,
    height: 36,
    objectFit: "contain",
    marginRight: 10,
  },
  headerTextBlock: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  branchName: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  periodText: {
    fontSize: 8,
    color: "#555555",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    width: "100%",
  },
  headerRow: {
    backgroundColor: "#E5E7EB",
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  bodyRow: {
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderLeftWidth: 1,
  },
  zebraRow: {
    backgroundColor: "#F9FAFB",
  },
  totalsRow: {
    backgroundColor: "#F3F4F6",
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderLeftWidth: 1,
    borderTopWidth: 1,
  },
  cell: {
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#D1D5DB",
    padding: 4,
    justifyContent: "center",
  },
  cellText: {
    width: "100%",
    fontSize: 8,
    lineHeight: 1.2,
  },
  cellTextCenter: {
    width: "100%",
    fontSize: 8,
    lineHeight: 1.2,
    textAlign: "center",
  },
  cellTextRight: {
    width: "100%",
    fontSize: 8,
    lineHeight: 1.2,
    textAlign: "right",
  },
  headerCell: {
    fontWeight: "bold",
    fontSize: 8,
  },
  totalsText: {
    fontSize: 8,
    fontWeight: "bold",
  },
  emptyMessage: {
    textAlign: "center",
    paddingVertical: 16,
    color: "#6B7280",
    fontSize: 9,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  footer: {
    marginTop: 8,
    fontSize: 7,
    color: "#6B7280",
    textAlign: "right",
  },
});
