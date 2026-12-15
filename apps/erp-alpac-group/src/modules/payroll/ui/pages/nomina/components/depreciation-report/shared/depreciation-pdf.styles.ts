import { StyleSheet } from "@react-pdf/renderer";

const BORDER_COLOR = "#d1d5db";

export const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 36,
    paddingHorizontal: 24,
    fontSize: 9,
    fontFamily: "Helvetica",
  },

  header: {
    position: "relative",
    minHeight: 40,
    justifyContent: "center",
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    borderBottomStyle: "solid",
  },
  logo: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 90,
    height: 36,
    objectFit: "contain",
  },
  headerText: { alignItems: "center", paddingHorizontal: 100 },
  company: { fontSize: 9, color: "#555", textAlign: "center" },
  title: { fontSize: 15, fontWeight: "bold", marginTop: 2, textAlign: "center" },
  subtitle: { fontSize: 8, color: "#555", marginTop: 2, textAlign: "center" },

  summaryRow: { flexDirection: "row", marginBottom: 10 },
  summaryBox: {
    flex: 1,
    padding: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderStyle: "solid",
  },
  summaryLabel: { fontSize: 7, color: "#6b7280" },
  summaryValue: { fontSize: 11, fontWeight: "bold", marginTop: 2 },

  sectionTitle: { fontSize: 10, fontWeight: "bold", marginTop: 8 },
  sectionMeta: { fontSize: 8, color: "#555", marginTop: 2, marginBottom: 4 },
  emptyText: { marginTop: 20, textAlign: "center", color: "#555" },

  table: {
    borderStyle: "solid",
    borderColor: BORDER_COLOR,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  row: { flexDirection: "row" },
  headRow: { backgroundColor: "#e5e7eb" },
  totalRow: { backgroundColor: "#f3f4f6" },
  cell: {
    paddingVertical: 3,
    paddingHorizontal: 4,
    fontSize: 8,
    borderStyle: "solid",
    borderColor: BORDER_COLOR,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  boldText: { fontWeight: "bold" },
  alignRight: { textAlign: "right" },

  footer: {
    position: "absolute",
    bottom: 14,
    left: 24,
    right: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: "#6b7280",
  },
});
