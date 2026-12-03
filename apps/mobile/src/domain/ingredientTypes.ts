import type { IngredientType, ProductSummary } from "./types.ts";

// Group labels shown as headings in the product list (docs/CONTENT_GUIDELINES.md → Product groups).
// Groups say what an ingredient IS, never what it does – no "gut health" or "anti-ageing" (ground rule 4).
// The order here is the order of the headings on screen.
const INGREDIENT_TYPE_LABELS: Record<IngredientType, string> = {
  MICROBIAL_PROTEIN: "Microbial protein",
  CULTIVATED_MEAT: "Cultivated meat",
  PRECISION_FERMENTATION: "Precision fermentation",
  INSECT_PROTEIN: "Insect protein",
  BACTERIAL_INGREDIENT: "Bacterial ingredients",
  OLIGOSACCHARIDE: "Oligosaccharides",
  NAD_PRECURSOR: "NAD+ precursors",
  POLYPHENOL_METABOLITE: "Polyphenol metabolites",
  VITAMIN_SOURCE: "Vitamin sources",
  OTHER: "Other ingredients",
};

export type ProductGroup = {
  type: IngredientType;
  title: string;
  data: ProductSummary[]; // SectionList expects the rows in a field called "data"
};

// Splits a product list into groups, in the order of INGREDIENT_TYPE_LABELS.
// Groups without products are left out, so there are no empty headings.
export function groupByIngredientType(products: ProductSummary[]): ProductGroup[] {
  const types = Object.keys(INGREDIENT_TYPE_LABELS) as IngredientType[];
  return types
    .map((type) => ({
      type,
      title: INGREDIENT_TYPE_LABELS[type],
      data: products.filter((product) => product.ingredientType === type),
    }))
    .filter((group) => group.data.length > 0);
}
