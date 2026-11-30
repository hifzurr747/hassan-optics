"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import { Eye, ShieldCheck, Heart, Sparkles } from "lucide-react";

interface ProductCardProps {
  product: {
    id: string;
    slug: string;
    name: string;
    brand: string;
    category: string;
    basePrice: number;
    discountPrice?: number | null;
    stockQuantity?: number;
    shape?: string | null;
    material?: string | null;
    gender?: string | null;
    images: { url: string; altText?: string | null }[];
    variants?: { colorName: string; colorHex: string }[];
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [mounted, setMounted] = useState(false);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const wishlist = useCartStore((s) => s.wishlist);

  useEffect(() => {
    setMounted(true);
  }, []);

  const primaryImage =
    product.images[0]?.url ||
    "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=800&q=80";
  const hoverImage = product.images[1]?.url || primaryImage;

  const currentPrice = product.discountPrice ?? product.basePrice;
  const hasDiscount = product.discountPrice && product.discountPrice < product.basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.basePrice - product.discountPrice!) / product.basePrice) * 100)
    : 0;

  const isOutOfStock = product.stockQuantity !== undefined && product.stockQuantity <= 0;
  const saved = mounted && (wishlist || []).some((w) => w.productId === product.id);

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300">
      {/* Left Badges */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
        {isOutOfStock ? (
          <span className="bg-red-600 text-white text-[9px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md uppercase shadow-xs">
            Out of Stock
          </span>
        ) : hasDiscount ? (
          <span className="bg-[#F15A24] text-white text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md tracking-wider uppercase shadow-xs">
            Save {discountPercent}%
          </span>
        ) : null}

        {product.category !== "contact-lenses" && !isOutOfStock && (
          <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-medium px-1.5 sm:px-2 py-0.5 rounded-md flex items-center gap-1">
            <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-400" />
            <span className="hidden xs:inline">Ready + Rx Option</span>
            <span className="xs:hidden">Ready</span>
          </span>
        )}
      </div>

      {/* Right Wishlist Heart */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: currentPrice,
            image: primaryImage,
            category: product.category,
          });
        }}
        aria-label="Save to Wishlist"
        className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs border border-slate-200 flex items-center justify-center transition cursor-pointer"
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            saved ? "fill-[#F15A24] text-[#F15A24]" : "text-slate-500 hover:text-[#F15A24]"
          }`}
        />
      </button>

      {/* Product Image Link */}
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] bg-slate-50 overflow-hidden">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover object-center group-hover:scale-105 transition-transform duration-500 ${
            isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
          }`}
        />
        {product.images[1] && (
          <Image
            src={hoverImage}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}
      </Link>

      {/* Card Body */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-1">
        {/* Brand & Category */}
        <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 mb-1">
          <span className="font-semibold uppercase tracking-wider text-[#1B2A4A] truncate max-w-[90px] sm:max-w-none">
            {product.brand}
          </span>
          {product.shape && (
            <span className="bg-slate-100 text-slate-600 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[11px] font-medium shrink-0">
              {product.shape}
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={`/product/${product.slug}`} className="hover:text-[#F15A24] transition-colors">
          <h3 className="font-semibold text-slate-900 text-xs sm:text-sm md:text-base line-clamp-1 mb-1.5">
            {product.name}
          </h3>
        </Link>

        {/* Color swatches + Quick Virtual Try-On */}
        <div className="flex items-center justify-between gap-1 mb-2 min-h-[18px]">
          {product.variants && product.variants.length > 0 ? (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400">Colors:</span>
              {product.variants.map((v, idx) => (
                <span
                  key={idx}
                  title={v.colorName}
                  style={{ backgroundColor: v.colorHex }}
                  className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-slate-300 shadow-xs inline-block"
                />
              ))}
            </div>
          ) : (
            <span />
          )}

          {product.category !== "contact-lenses" && (
            <Link
              href={`/virtual-try-on?frame=${product.slug}`}
              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#F15A24] hover:underline shrink-0"
              title="Virtual Face Try-On"
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>Try On</span>
            </Link>
          )}
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-2 sm:pt-3 border-t border-slate-100 flex flex-col xs:flex-row sm:flex-row items-start xs:items-center sm:items-center justify-between gap-1.5 sm:gap-2">
          <div>
            <div className="text-[10px] sm:text-xs text-slate-400">Starting from</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base md:text-lg font-bold text-[#1B2A4A]">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                  {formatPrice(product.basePrice)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="w-full xs:w-auto sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-[#1B2A4A] text-white text-[11px] sm:text-xs font-medium rounded-lg hover:bg-[#F15A24] transition-colors shadow-xs"
          >
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>{isOutOfStock ? "View" : "Options"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
