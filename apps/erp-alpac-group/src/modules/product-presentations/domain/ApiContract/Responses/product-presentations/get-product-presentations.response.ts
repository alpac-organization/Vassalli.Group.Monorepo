export interface ProductPresentationDto {
  product_presentation_id: string;
  name: string;
}

export type GetProductPresentationsResponse = ProductPresentationDto[];
