import { Document, Page } from "@react-pdf/renderer";
import { formatDate } from "@app/shared/utils/string.utils";
import { quoteAnalysisPdfStyles as styles } from "@app/modules/finance/ui/pages/quote-analisys/templates/styles/quote-analysis.styles";
import { resolveQuoteAnalysisPdfPalette } from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import { buildQuoteAnalysisPdfViewModel } from "@app/modules/finance/ui/pages/quote-analisys/templates/utils/build-quote-analysis-view-model";
import {
	chunkSuppliers,
	getProviderBlockWidth,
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
	const lastChunkIndex = supplierChunks.length - 1;
	const dateLabel = formatDate(
		elaborationDate || detail.sent_to_review_at || new Date().toISOString(),
	);

	return (
		<Document>
			{supplierChunks.map((chunk, chunkIndex) => {
				const colorIndexOffset = chunkIndex * SUPPLIERS_PER_PAGE_CHUNK;
				const providerWidth = getProviderBlockWidth(chunk.length);
				const isLastChunk = chunkIndex === lastChunkIndex;

				return (
					<Page
						key={`supplier-chunk-${chunkIndex}`}
						size="LETTER"
						orientation="landscape"
						style={styles.page}
					>
						<QuoteAnalysisPdfHeader
							companyLogoUrl={companyLogoUrl}
							dateLabel={dateLabel}
							palette={palette}
						/>

						<QuoteAnalysisPdfItemsTable
							suppliers={chunk}
							items={items}
							totals={totals}
							providerWidth={providerWidth}
							palette={palette}
							colorIndexOffset={colorIndexOffset}
						/>

						<QuoteAnalysisPdfQualitativeTable
							suppliers={chunk}
							qualitative={qualitative}
							palette={palette}
							colorIndexOffset={colorIndexOffset}
						/>

						{isLastChunk ? (
							<>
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
							</>
						) : null}
					</Page>
				);
			})}
		</Document>
	);
}
