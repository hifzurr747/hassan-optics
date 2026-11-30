"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  ShoppingBag,
  Menu,
  X,
  MapPin,
  Calendar,
  Search,
  Sparkles,
  Heart,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { useCartStore } from "@/lib/store";
import { STORE_INFO } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Live Search & Wishlist Modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const openCart = useCartStore((state) => state.openCart);
  const getItemCount = useCartStore((state) => state.getItemCount);
  const wishlist = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);

  useEffect(() => {
    useCartStore.persist.rehydrate();
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchOpen, searchQuery]);

  const itemCount = mounted ? getItemCount() : 0;
  const wishlistCount = mounted ? (wishlist || []).length : 0;

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Eyeglasses", href: "/shop?category=eyeglasses" },
    { name: "Sunglasses", href: "/sunglasses" },
    { name: "Virtual Try-On", href: "/virtual-try-on", isNew: true },
    { name: "Contact Lenses", href: "/contact-lenses" },
    { name: "Face Shape Guide", href: "/face-shape-guide", desktop2xlOnly: true },
    { name: "Book Eye Test", href: "/book-eye-test", highlight: true },
    { name: "Track Order", href: "/track-order", mobileOnly: true },
  ];

  const handleFullSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
            {/* Brand Logo with Official Hassan Optics Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
              <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-white shadow-xs border border-slate-200 p-0.5 shrink-0 group-hover:border-[#F15A24]/40 transition-colors">
                <Image
                  src="/images/hassan-logo.png"
                  alt="Hassan Optics Logo"
                  fill
                  priority
                  className="object-contain p-0.5"
                />
              </div>
              <div className="flex flex-col shrink-0">
                <span className="font-black text-base sm:text-xl lg:text-2xl tracking-tight text-navy-900 group-hover:text-navy-800 transition whitespace-nowrap">
                  HASSAN <span className="text-orange-500">OPTICS</span>
                </span>
                <span className="block text-[8px] sm:text-[9px] lg:text-[10px] tracking-wider uppercase font-bold text-slate-500 whitespace-nowrap">
                  {STORE_INFO.tagline}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => {
                if (link.mobileOnly) return null;

                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href.split("?")[0]);

                if (link.highlight) {
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 transition border border-orange-200 whitespace-nowrap shrink-0"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{link.name}</span>
                    </Link>
                  );
                }

                if (link.isNew) {
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-bold text-slate-800 hover:text-[#F15A24] transition whitespace-nowrap shrink-0 group"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#F15A24] group-hover:rotate-12 transition-transform shrink-0" />
                      <span>{link.name}</span>
                      <span className="text-[9px] bg-[#F15A24] text-white px-1.5 py-0.2 rounded-full font-extrabold uppercase">
                        New
                      </span>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-semibold transition whitespace-nowrap shrink-0 ${
                      link.desktop2xlOnly ? "hidden 2xl:inline-block" : "inline-block"
                    } ${
                      isActive
                        ? "text-orange-500 bg-orange-50/60 font-bold"
                        : "text-slate-700 hover:text-navy-900 hover:bg-slate-50"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons (Always fully visible, never clipped) */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Instant Live Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search Catalog"
                title="Search Frames & Lenses"
                className="p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-full transition shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Saved Wishlist Trigger */}
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label="Saved Wishlist"
                title="Saved Frames (Wishlist)"
                className="relative p-2 text-slate-600 hover:text-[#F15A24] hover:bg-orange-50 rounded-full transition shrink-0 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    wishlistCount > 0 ? "fill-[#F15A24] text-[#F15A24]" : ""
                  }`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#F15A24] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Cart Trigger */}
              <button
                onClick={openCart}
                aria-label="View Cart"
                className="relative flex items-center gap-1.5 sm:gap-2 bg-navy-900 hover:bg-navy-800 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full font-semibold text-xs sm:text-sm transition shadow-sm active:scale-95 shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Cart</span>
                {itemCount > 0 && (
                  <span className="bg-orange-500 text-white text-[10px] sm:text-xs font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center animate-in zoom-in shrink-0">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-slate-700 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition shrink-0"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-base font-medium transition ${
                  link.highlight
                    ? "bg-orange-50 text-orange-600 font-bold border border-orange-200"
                    : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500" />
                <span>{STORE_INFO.address}</span>
              </div>
              <div className="text-slate-500">{STORE_INFO.timings}</div>
            </div>
          </div>
        )}
      </header>

      {/* Instant Live Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 print:hidden">
          <div
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <form onSubmit={handleFullSearchSubmit} className="p-4 border-b border-slate-100 flex items-center gap-3">
              <Search className="w-5 h-5 text-[#F15A24] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ray-Ban, Dior, Aviator, Blue Cut, Contact Lenses..."
                className="flex-1 text-sm text-slate-900 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Quick Suggestion Chips */}
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400 font-semibold mr-1">Popular:</span>
              {["Aviator", "Ray-Ban", "Dior", "Round", "Titanium", "Sunglasses"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-[#F15A24] hover:text-[#F15A24] transition cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {searching ? (
                <div className="p-8 text-center text-xs text-slate-400">Searching frames...</div>
              ) : searchResults.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No frames found for &quot;{searchQuery}&quot;.
                </div>
              ) : (
                searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={`/product/${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="p-3.5 hover:bg-slate-50 flex items-center gap-3 transition"
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold uppercase text-[#F15A24]">
                        {item.brand}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 capitalize">
                        {item.category} {item.shape ? `• ${item.shape}` : ""}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs sm:text-sm font-extrabold text-[#1B2A4A]">
                        {formatPrice(item.price)}
                      </div>
                      {item.stockQuantity <= 0 && (
                        <span className="text-[10px] text-red-500 font-semibold">Out of stock</span>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-400">Press Enter to view full catalog results</span>
              <button
                type="button"
                onClick={handleFullSearchSubmit}
                className="inline-flex items-center gap-1 font-bold text-[#F15A24] hover:underline cursor-pointer"
              >
                <span>View All in Shop</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Saved Wishlist Modal */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
          <div
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 fill-[#F15A24] text-[#F15A24]" />
                <h3 className="font-extrabold text-base text-[#1B2A4A]">
                  Saved Frames ({wishlistCount})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {wishlistCount === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Heart className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No Saved Frames Yet</p>
                  <p className="text-xs text-slate-500">
                    Tap the heart icon on any frame or sunglasses to save and compare them here.
                  </p>
                </div>
              ) : (
                (wishlist || []).map((w) => (
                  <div key={w.productId} className="p-3.5 flex items-center gap-3 hover:bg-slate-50">
                    <Link
                      href={`/product/${w.slug}`}
                      onClick={() => setWishlistOpen(false)}
                      className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0"
                    >
                      <Image src={w.image} alt={w.name} fill className="object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#F15A24]">
                        {w.brand}
                      </span>
                      <Link
                        href={`/product/${w.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="block text-xs font-bold text-slate-900 truncate hover:text-[#F15A24]"
                      >
                        {w.name}
                      </Link>
                      <span className="text-xs font-extrabold text-[#1B2A4A]">
                        {formatPrice(w.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(w)}
                      className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                      title="Remove from saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
