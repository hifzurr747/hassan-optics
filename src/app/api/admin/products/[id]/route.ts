import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/adminAuth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { isPrimary: "desc" } }, variants: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    const body = await request.json();

    const data: Record<string, any> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.slug !== undefined) data.slug = String(body.slug).trim().toLowerCase();
    if (body.brand !== undefined) data.brand = String(body.brand).trim();
    if (body.category !== undefined) data.category = body.category;
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.frameType !== undefined) data.frameType = body.frameType || null;
    if (body.shape !== undefined) data.shape = body.shape || null;
    if (body.material !== undefined) data.material = body.material || null;
    if (body.gender !== undefined) data.gender = body.gender || "Unisex";
    if (body.sizeCategory !== undefined) data.sizeCategory = body.sizeCategory || null;
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.stockQuantity !== undefined) {
      data.stockQuantity = Math.max(0, parseInt(body.stockQuantity) || 0);
    }
    if (body.basePrice !== undefined) {
      data.basePrice = parseFloat(body.basePrice);
    }
    if (body.discountPrice !== undefined) {
      data.discountPrice =
        body.discountPrice === "" || body.discountPrice === null
          ? null
          : parseFloat(body.discountPrice);
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    if (body.imageUrl !== undefined && String(body.imageUrl).trim()) {
      await prisma.productImage.deleteMany({ where: { productId: id, isPrimary: true } });
      await prisma.productImage.create({
        data: {
          productId: id,
          url: String(body.imageUrl).trim(),
          isPrimary: true,
          altText: updated.name,
        },
      });
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    const orderRefs = await prisma.orderItem.count({ where: { productId: id } });

    if (orderRefs > 0) {
      // Preserve historical order records while marking product out-of-stock / archived
      await prisma.product.update({
        where: { id },
        data: { stockQuantity: 0, isFeatured: false },
      });
      return NextResponse.json(
        {
          error:
            "Is product ke orders pehle se mojood hain is liye history bachane ke liye stock 0 (Out of Stock) kar diya gaya hai.",
          archivedInstead: true,
        },
        { status: 409 }
      );
    }

    await prisma.product.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
