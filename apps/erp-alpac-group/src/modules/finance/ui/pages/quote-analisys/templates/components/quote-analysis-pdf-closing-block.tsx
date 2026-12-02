import { Text, View } from "@react-pdf/renderer";
import type { QuoteAnalysisPdfPalette } from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";

type QuoteAnalysisPdfClosingBlockProps = {
	adminSuggestion: string;
	selectedSupplierNames: string;
	justification: string;
	palette: QuoteAnalysisPdfPalette;
};

export function QuoteAnalysisPdfClosingBlock({
	adminSuggestion,
	selectedSupplierNames,
	justification,
	palette,
}: QuoteAnalysisPdfClosingBlockProps) {
	const labelStyle = [
		styles.closingLabel,
		{ backgroundColor: palette.surface, color: palette.primaryDark },
	];

	return (
		<View style={[styles.closingBlock, { borderColor: palette.borderOuter }]}>
			<View style={styles.closingRow}>
				<Text style={labelStyle}>* Sugerencia del técnico:</Text>
				<Text style={styles.closingValue}>N/A</Text>
			</View>
			<View style={styles.closingRow}>
				<Text style={labelStyle}>* Sugerencia del Administrador:</Text>
				<Text style={styles.closingValue}>{adminSuggestion}</Text>
			</View>
			<View style={styles.closingRow}>
				<Text style={labelStyle}>* Proveedor seleccionado:</Text>
				<Text style={[styles.closingValue, styles.cellBold]}>
					{selectedSupplierNames}
				</Text>
			</View>
			<View style={[styles.closingRow, styles.closingRowLast]}>
				<Text style={labelStyle}>* Justificación:</Text>
				<Text style={styles.closingValue}>{justification}</Text>
			</View>
		</View>
	);
}
