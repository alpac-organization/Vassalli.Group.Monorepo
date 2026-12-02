import { StyleSheet } from "@react-pdf/renderer";

export const quoteAnalysisPdfStyles = StyleSheet.create({
	page: {
		paddingTop: 10,
		paddingBottom: 10,
		paddingHorizontal: 16,
		fontSize: 7,
		fontFamily: "Helvetica",
		color: "#243b53",
		backgroundColor: "#ffffff",
	},
	headerRow: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 8,
		paddingBottom: 6,
		borderBottomWidth: 1,
	},
	headerLeft: {
		width: "18%",
		alignItems: "flex-start",
	},
	headerCenter: {
		width: "64%",
		alignItems: "center",
		justifyContent: "center",
	},
	headerRight: {
		width: "18%",
	},
	logo: {
		width: 38,
		height: 38,
		objectFit: "contain",
	},
	documentTitle: {
		fontSize: 11,
		fontFamily: "Helvetica-Bold",
		textAlign: "center",
		textTransform: "uppercase",
		letterSpacing: 0.3,
	},
	dateLine: {
		fontSize: 8,
		marginTop: 2,
		textAlign: "center",
	},
	table: {
		borderWidth: 1,
		borderColor: "#b8cde4",
		width: "100%",
	},
	row: {
		flexDirection: "row",
		borderBottomWidth: 1,
		borderBottomColor: "#dbe6f2",
		minHeight: 16,
	},
	rowLast: {
		borderBottomWidth: 0,
	},
	cell: {
		borderRightWidth: 1,
		borderRightColor: "#dbe6f2",
		paddingVertical: 3,
		paddingHorizontal: 2,
		justifyContent: "center",
	},
	cellLast: {
		borderRightWidth: 0,
	},
	cellCenter: {
		textAlign: "center",
	},
	cellBold: {
		fontFamily: "Helvetica-Bold",
	},
	headerCell: {
		fontFamily: "Helvetica-Bold",
		fontSize: 7,
		textAlign: "center",
	},
	subHeaderCell: {
		fontFamily: "Helvetica-Bold",
		fontSize: 6.5,
		textAlign: "center",
	},
	bodyText: {
		fontSize: 6.5,
		color: "#1e293b",
	},
	totalsLabel: {
		fontFamily: "Helvetica-Bold",
		fontSize: 7,
		textAlign: "right",
		paddingRight: 4,
	},
	sectionGap: {
		marginTop: 5,
	},
	qualLabel: {
		fontFamily: "Helvetica-Bold",
		fontSize: 7,
		paddingHorizontal: 4,
	},
	qualHeader: {
		fontFamily: "Helvetica-Bold",
		fontSize: 7,
		textAlign: "center",
	},
	closingBlock: {
		marginTop: 5,
		borderWidth: 1,
		borderColor: "#b8cde4",
	},
	closingRow: {
		flexDirection: "row",
		borderBottomWidth: 1,
		borderBottomColor: "#dbe6f2",
		minHeight: 18,
	},
	closingRowLast: {
		borderBottomWidth: 0,
		minHeight: 28,
	},
	closingLabel: {
		width: "28%",
		borderRightWidth: 1,
		borderRightColor: "#dbe6f2",
		paddingVertical: 4,
		paddingHorizontal: 4,
		fontFamily: "Helvetica-Bold",
		fontSize: 7,
		justifyContent: "center",
	},
	closingValue: {
		width: "72%",
		paddingVertical: 2,
		paddingHorizontal: 4,
		fontSize: 7,
		color: "#243b53",
		justifyContent: "flex-start",
	},
	signatures: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: 14,
		paddingHorizontal: 24,
	},
	signatureBlock: {
		width: "40%",
		alignItems: "center",
	},
	signatureLine: {
		borderBottomWidth: 1,
		width: "100%",
		marginBottom: 4,
	},
	signatureName: {
		fontSize: 8,
		fontFamily: "Helvetica-Bold",
		textAlign: "center",
	},
	signatureRole: {
		fontSize: 7,
		textAlign: "center",
		marginTop: 2,
	},
});
