import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();

    const products = await prisma.product.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q } },
              { brand: { contains: q } },
              { shape: { contains: q } },
              { category: { contains: q } },
              { material: { contains: q } },
            ],
          }
        : undefined,
      include: {
        images: { orderBy: { isPrimary: "desc" }, take: 1 },
      },
      orderBy: { isFeatured: "desc" },
      take: 8,
    });

    return NextResponse.json({
      results: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        category: p.category,
        shape: p.shape,
        price: p.discountPrice ?? p.basePrice,
        stockQuantity: p.stockQuantity,
        image:
          p.images[0]?.url ||
          "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=400&q=80",
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ results: [], error: error.message }, { status: 500 });
  }
}
