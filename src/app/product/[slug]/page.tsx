import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { isPrimary: "desc" }, take: 1 } },
  });

  if (!product) {
    return {
      title: "Product Not Found | Hassan Optics Mianwali",
    };
  }

  const activePrice = product.discountPrice ?? product.basePrice;
  const imageUrl = product.images[0]?.url || "/images/hassan-logo.png";
  const title = `${product.name} (${formatPrice(activePrice)}) | ${product.brand} — Hassan Optics`;
  const description = `${product.description.slice(0, 150)}... Order online with Cash on Delivery & Free Protective Hard Case from Hassan Optics, Mianwali.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: imageUrl.startsWith("data:") ? ["/images/hassan-logo.png"] : [imageUrl],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl.startsWith("data:") ? ["/images/hassan-logo.png"] : [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { isPrimary: "desc" } },
      variants: true,
      reviews: { orderBy: { createdAt: "desc" }, take: 25 },
    },
  });

  if (!product) {
    notFound();
  }

  const [lensOptions, relatedProducts] = await Promise.all([
    prisma.lensOption.findMany({ orderBy: { price: "asc" } }),
    prisma.product.findMany({
      where: {
        category: product.category,
        id: { not: product.id },
      },
      include: {
        images: { orderBy: { isPrimary: "desc" } },
        variants: true,
      },
      take: 4,
    }),
  ]);

  const activePrice = product.discountPrice ?? product.basePrice;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => img.url).filter((u) => !u.startsWith("data:")),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: activePrice,
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Hassan Optics Mianwali",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        lensOptions={lensOptions}
        relatedProducts={relatedProducts}
        initialReviews={product.reviews.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
