-- Phase 7b: group products by what the ingredient is (CONTENT_GUIDELINES.md → Product groups).
-- Hand-edited: a required column can't be added to a table that already has rows,
-- so it is added as nullable, filled in for the existing products, then made required.

-- CreateEnum
CREATE TYPE "IngredientType" AS ENUM ('MICROBIAL_PROTEIN', 'CULTIVATED_MEAT', 'PRECISION_FERMENTATION', 'BACTERIAL_INGREDIENT', 'NAD_PRECURSOR', 'POLYPHENOL_METABOLITE', 'OTHER');

-- 1. Add the column, empty for now
ALTER TABLE "Product" ADD COLUMN "ingredientType" "IngredientType";

-- 2. Fill it in for the products that already exist
UPDATE "Product" SET "ingredientType" = 'MICROBIAL_PROTEIN' WHERE "slug" = 'solein';
UPDATE "Product" SET "ingredientType" = 'NAD_PRECURSOR' WHERE "slug" = 'nmn';
UPDATE "Product" SET "ingredientType" = 'OTHER' WHERE "ingredientType" IS NULL;

-- 3. Now every row has a value, so it can be required
ALTER TABLE "Product" ALTER COLUMN "ingredientType" SET NOT NULL;
