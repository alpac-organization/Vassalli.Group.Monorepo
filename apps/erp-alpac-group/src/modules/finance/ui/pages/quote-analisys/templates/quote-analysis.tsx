import { Document, Page, View } from "@react-pdf/renderer";
import { formatDate } from "@app/shared/utils/string.utils";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";
import { resolveQuoteAnalysisPdfPalette } from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import { buildQuoteAnalysisPdfViewModel } from "@app/modules/finance/ui/pages/quote-analisys/templates/utils/build-quote-analysis-view-model";
import {
	chunkArray,
	chunkSuppliers,
	getProviderBlockWidth,
	ITEMS_PER_PAGE,
	SUPPLIER_ROWS_PER_PAGE,
	SUPPLIERS_PER_PAGE_CHUNK,
} from "@app/modules/finance/ui/pages/quote-analisys/templates/utils/pdf-layout.utils";
import type { QuoteAnalysisPDFProps } from "@app/modules/finance/ui/pages/quote-analisys/templates/types/quote-analysis.types";
import { QuoteAnalysisPdfHeader } from "@app/modules/finance/ui/pages/quote-analisys/templates/components/quote-analysis-pdf-header";
import { QuoteAnalysisPdfItemsTable } from "@app/modules/finance/ui/pages/quote-analisys/templates/components/quote-analysis-pdf-items-table";
import { QuoteAnalysisPdfQualitativeTable } from "@app/modules/finance/ui/pages/quote-analisys/templates/components/quote-analysis-pdf-qualitative-table";
import { QuoteAnalysisPdfClosingBlock } from "@app/modules/finance/ui/pages/quote-analisys/templates/components/quote-analysis-pdf-closing-block";
import { QuoteAnalysisPdfSignatures } from "@app/modules/finance/ui/pages/quote-analisys/templates/components/quote-analysis-pdf-signatures";

export function QuoteAnalysisPDF({
	detail,
	products,
	companyLogoUrl,
	elaborationDate,
}: QuoteAnalysisPDFProps) {
	const palette = resolveQuoteAnalysisPdfPalette();
	const viewModel = buildQuoteAnalysisPdfViewModel(detail, products);
	const { suppliers, items, totals, qualitative } = viewModel;
	const supplierChunks = chunkSuppliers(suppliers, SUPPLIERS_PER_PAGE_CHUNK);
	const itemGroups = chunkArray(items, ITEMS_PER_PAGE);
	if (itemGroups.length === 0) itemGroups.push([]);
	const lastGroupIndex = itemGroups.length - 1;
	const startsNewPage = (chunkIndex: number) =>
		chunkIndex > 0 && chunkIndex % SUPPLIER_ROWS_PER_PAGE === 0;
	const dateLabel = formatDate(
		elaborationDate || detail.sent_to_review_at || new Date().toISOString(),
	);

	return (
		<Document>
			<Page size="LEGAL" orientation="landscape" style={styles.page}>
				<QuoteAnalysisPdfHeader
					companyLogoUrl={companyLogoUrl}
					dateLabel={dateLabel}
					palette={palette}
				/>

				{itemGroups.map((group, groupIndex) => (
					<View key={`items-group-${groupIndex}`} break={groupIndex > 0}>
						{supplierChunks.map((chunk, chunkIndex) => (
							<View
								key={`items-chunk-${groupIndex}-${chunkIndex}`}
								break={startsNewPage(chunkIndex)}
								style={chunkIndex > 0 ? styles.sectionGap : undefined}
							>
								<QuoteAnalysisPdfItemsTable
									suppliers={chunk}
									items={group}
									totals={totals}
									providerWidth={getProviderBlockWidth(chunk.length)}
									palette={palette}
									colorIndexOffset={chunkIndex * SUPPLIERS_PER_PAGE_CHUNK}
									showTotals={groupIndex === lastGroupIndex}
								/>
							</View>
						))}
					</View>
				))}

				{supplierChunks.map((chunk, chunkIndex) => (
					<View
						key={`qualitative-chunk-${chunkIndex}`}
						break={startsNewPage(chunkIndex)}
					>
						<QuoteAnalysisPdfQualitativeTable
							suppliers={chunk}
							qualitative={qualitative}
							palette={palette}
							colorIndexOffset={chunkIndex * SUPPLIERS_PER_PAGE_CHUNK}
						/>
					</View>
				))}

				<View wrap={false}>
					<QuoteAnalysisPdfClosingBlock
						adminSuggestion={viewModel.adminSuggestion}
						selectedSupplierNames={viewModel.selectedSupplierNames}
						justification={viewModel.justification}
						palette={palette}
					/>

					<QuoteAnalysisPdfSignatures
						elaboratedBy={viewModel.elaboratedBy}
						palette={palette}
					/>
				</View>
			</Page>
		</Document>
	);
}
