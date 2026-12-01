export interface CatalogItem {
  value: number;
  name: string;
  label: string;
}

export interface PermissionFormsOptions {
  permit_types: CatalogItem[];
  family_relationships: CatalogItem[];
}
