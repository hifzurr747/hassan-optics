import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/adminAuth";

export async function GET(request: Request) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const products = await prisma.product.findMany({
      include: {
        images: true,
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const {
      name,
      slug,
      brand,
      category,
      basePrice,
      discountPrice,
      description,
      frameType,
      shape,
      material,
      gender,
      sizeCategory,
      lensWidth,
      bridgeWidth,
      templeLength,
      stockQuantity,
      isFeatured,
      imageUrl,
      secondaryImageUrl,
      variants,
    } = body;

    if (!name || !slug || !brand || !category || !basePrice || !description) {
      return NextResponse.json(
        { error: "Missing required product fields" },
        { status: 400 }
      );
    }

    const parsedBase = parseFloat(basePrice);
    const parsedDiscount =
      discountPrice !== undefined && discountPrice !== "" && discountPrice !== null
        ? parseFloat(discountPrice)
        : null;

    if (!Number.isFinite(parsedBase) || parsedBase <= 0) {
      return NextResponse.json({ error: "Invalid base price" }, { status: 400 });
    }

    const imageEntries: { url: string; isPrimary: boolean; altText: string }[] = [];
    if (imageUrl && String(imageUrl).trim()) {
      imageEntries.push({
        url: String(imageUrl).trim(),
        isPrimary: true,
        altText: name,
      });
    }
    if (secondaryImageUrl && String(secondaryImageUrl).trim()) {
      imageEntries.push({
        url: String(secondaryImageUrl).trim(),
        isPrimary: false,
        altText: `${name} alternate view`,
      });
    }

    const created = await prisma.product.create({
      data: {
        name: String(name).trim(),
        slug: String(slug).trim().toLowerCase(),
        brand: String(brand).trim(),
        category,
        basePrice: parsedBase,
        discountPrice: parsedDiscount && parsedDiscount < parsedBase ? parsedDiscount : null,
        description: String(description).trim(),
        frameType: frameType || null,
        shape: shape || null,
        material: material || null,
        gender: gender || "Unisex",
        sizeCategory: sizeCategory || "Medium",
        lensWidth: lensWidth ? parseInt(lensWidth) : null,
        bridgeWidth: bridgeWidth ? parseInt(bridgeWidth) : null,
        templeLength: templeLength ? parseInt(templeLength) : null,
        stockQuantity: stockQuantity !== undefined ? Math.max(0, parseInt(stockQuantity) || 0) : 10,
        isFeatured: Boolean(isFeatured),
        images: imageEntries.length > 0 ? { create: imageEntries } : undefined,
        variants:
          Array.isArray(variants) && variants.length > 0
            ? {
                create: variants
                  .filter((v: any) => v.colorName)
                  .map((v: any) => ({
                    colorName: String(v.colorName).trim(),
                    colorHex: v.colorHex || "#1B2A4A",
                    stock: Math.max(0, parseInt(v.stock) || 5),
                  })),
              }
            : undefined,
      },
      include: { images: true, variants: true },
    });

    return NextResponse.json({ success: true, product: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
