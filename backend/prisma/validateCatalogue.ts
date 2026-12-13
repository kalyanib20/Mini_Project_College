import { BRAND_DEFINITIONS, generateFullCatalogue } from "../src/utils/catalogueGenerator";

function validate() {
  const products = generateFullCatalogue();
  const errors: string[] = [];

  if (BRAND_DEFINITIONS.length !== 33) {
    errors.push(`Expected 33 brands, found ${BRAND_DEFINITIONS.length}`);
  }

  if (products.length < 3300) {
    errors.push(`Expected at least 3300 products, found ${products.length}`);
  }

  const skus = new Set<string>();
  const names = new Set<string>();
  const descriptions = new Set<string>();
  const countByBrand = new Map<string, number>();

  for (const p of products) {
    if (skus.has(p.sku)) errors.push(`Duplicate SKU: ${p.sku}`);
    skus.add(p.sku);

    if (names.has(p.name)) errors.push(`Duplicate product name: ${p.name}`);
    names.add(p.name);

    if (descriptions.has(p.description)) errors.push(`Duplicate description for: ${p.sku}`);
    descriptions.add(p.description);

    if (!p.brand || !p.categorySlug) errors.push(`Missing brand/category on ${p.sku}`);
    if (!p.imageUrl || !p.imageUrl.startsWith("https://")) errors.push(`Invalid image on ${p.sku}`);

    countByBrand.set(p.brand, (countByBrand.get(p.brand) ?? 0) + 1);
  }

  for (const b of BRAND_DEFINITIONS) {
    const count = countByBrand.get(b.name) ?? 0;
    if (count < 100) {
      errors.push(`Brand "${b.name}" has only ${count} products (minimum 100 required).`);
    }
  }

  if (errors.length > 0) {
    console.error("Catalogue validation FAILED:");
    for (const err of errors.slice(0, 20)) console.error(" -", err);
    process.exit(1);
  }

  console.log(`Catalogue validation PASSED:`);
  console.log(` - Brands: ${BRAND_DEFINITIONS.length}`);
  console.log(` - Total unique products: ${products.length}`);
  console.log(` - Unique SKUs: ${skus.size}`);
  console.log(` - Unique Names: ${names.size}`);
  console.log(` - Min products per brand: ${Math.min(...Array.from(countByBrand.values()))}`);
}

validate();
