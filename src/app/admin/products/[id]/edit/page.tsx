import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { isPrimary: "desc" } } },
  });

  if (!product) {
    notFound();
  }

  return (
    <ProductForm
      mode="edit"
      initialData={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        category: product.category,
        basePrice: String(product.basePrice),
        discountPrice: product.discountPrice ? String(product.discountPrice) : "",
        description: product.description,
        frameType: product.frameType || "Full Rim",
        shape: product.shape || "Rectangle",
        material: product.material || "Acetate",
        gender: product.gender || "Unisex",
        stockQuantity: String(product.stockQuantity),
        isFeatured: product.isFeatured,
        imageUrl: product.images[0]?.url || "",
      }}
    />
  );
}
