import { Text, View } from "@react-pdf/renderer";
import type { QuoteAnalysisPdfPalette } from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";

type QuoteAnalysisPdfSignaturesProps = {
	elaboratedBy: string;
	palette: QuoteAnalysisPdfPalette;
};

export function QuoteAnalysisPdfSignatures({
	elaboratedBy,
	palette,
}: QuoteAnalysisPdfSignaturesProps) {
	return (
		<View style={styles.signatures}>
			<View style={styles.signatureBlock}>
				<View
					style={[styles.signatureLine, { borderBottomColor: palette.accent }]}
				/>
				<Text style={[styles.signatureRole, { color: palette.muted }]}>
					* Elaborado por:
				</Text>
				<Text style={[styles.signatureName, { color: palette.primaryDark }]}>
					{elaboratedBy}
				</Text>
			</View>
			<View style={styles.signatureBlock}>
				<View
					style={[styles.signatureLine, { borderBottomColor: palette.accent }]}
				/>
				<Text style={[styles.signatureRole, { color: palette.muted }]}>
					* Aprobado
				</Text>
			</View>
		</View>
	);
}
