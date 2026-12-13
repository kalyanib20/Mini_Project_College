import { PrismaClient } from "@prisma/client";
import { BRAND_DEFINITIONS, generateFullCatalogue } from "../src/utils/catalogueGenerator";
import { hashPassword } from "../src/utils/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NEXORA database with 33 brands and 3,300 unique products...");

  const adminPassword = await hashPassword("Admin@1234");
  const customerPassword = await hashPassword("Customer@1234");

  const admin = await prisma.user.upsert({
    where: { email: "admin@nexora.store" },
    update: {},
    create: {
      email: "admin@nexora.store",
      fullName: "Aarav Mehta (Admin)",
      phone: "+91 9876543210",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@nexora.store" },
    update: {},
    create: {
      email: "customer@nexora.store",
      fullName: "Riya Sharma",
      phone: "+91 9811122233",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      cart: { create: {} },
      wishlist: { create: {} },
      addresses: {
        create: {
          label: "Home",
          fullName: "Riya Sharma",
          phone: "+91 9811122233",
          line1: "42 Indiranagar 100 Feet Road",
          line2: "Near Metro Station",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
          country: "India",
          isDefault: true,
        },
      },
    },
  });

  await prisma.cart.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  await prisma.wishlist.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });

  const categoriesData = [
    {
      name: "Fashion & Clothing",
      slug: "fashion-clothing",
      description: "Apparel, denim, sneakers, and streetwear from global & Indian labels.",
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Electronics",
      slug: "electronics",
      description: "Smartphones, laptops, ANC headphones, and portable audio.",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Watches & Accessories",
      slug: "watches-accessories",
      description: "Analog chronographs, smartwatches, and polarized eyewear.",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Beauty & Personal Care",
      slug: "beauty-personal-care",
      description: "Dermatologist-backed serums, cosmetics, and daily skincare.",
      imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Home & Lifestyle",
      slug: "home-lifestyle",
      description: "Furniture, kitchen appliances, insulated flasks, and home essentials.",
      imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = upserted.id;
  }

  const brandIds: Record<string, string> = {};
  for (const br of BRAND_DEFINITIONS) {
    const upserted = await prisma.brand.upsert({
      where: { slug: br.slug },
      update: {
        name: br.name,
        categoryGroup: br.categoryGroup,
        description: br.description,
      },
      create: {
        name: br.name,
        slug: br.slug,
        categoryGroup: br.categoryGroup,
        description: br.description,
      },
    });
    brandIds[br.name] = upserted.id;
  }

  const generated = generateFullCatalogue();
  const existingSkus = new Set(
    (await prisma.product.findMany({ select: { sku: true } })).map((p) => p.sku)
  );

  const toCreate = generated.filter((p) => !existingSkus.has(p.sku));
  console.log(`Existing products: ${existingSkus.size}, New products to insert: ${toCreate.length}`);

  const BATCH_SIZE = 100;
  for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
    const batch = toCreate.slice(i, i + BATCH_SIZE);
    await prisma.$transaction(
      batch.map((p) =>
        prisma.product.create({
          data: {
            name: p.name,
            slug: p.slug,
            brand: p.brand,
            brandId: brandIds[p.brand] ?? null,
            subcategory: p.subcategory,
            description: p.description,
            specifications: p.specifications,
            price: p.price,
            discountPrice: p.discountPrice,
            sku: p.sku,
            categoryId: categories[p.categorySlug],
            variants: p.variants,
            isFeatured: p.isFeatured,
            isTrending: p.isTrending,
            isBestSeller: p.isBestSeller,
            isNewArrival: p.isNewArrival,
            avgRating: p.avgRating,
            reviewCount: p.reviewCount,
            soldCount: p.soldCount,
            inventory: {
              create: {
                quantity: p.quantity,
                lowStockThreshold: 5,
              },
            },
            images: {
              create: [
                {
                  url: p.imageUrl,
                  altText: p.name,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            },
          },
        })
      )
    );
  }

  await prisma.coupon.upsert({
    where: { code: "NEXORA10" },
    update: {},
    create: {
      code: "NEXORA10",
      description: "10% off orders above ₹2,000",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderAmount: 2000,
      maxUses: 500,
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME500" },
    update: {},
    create: {
      code: "WELCOME500",
      description: "Flat ₹500 off orders above ₹5,000",
      discountType: "FIXED",
      discountValue: 500,
      minOrderAmount: 5000,
      maxUses: 250,
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  console.log(`Seed complete! Admin: ${admin.email}, Customer: ${customer.email}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
