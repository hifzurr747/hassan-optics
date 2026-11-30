"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Save, AlertCircle, Upload, ImageIcon } from "lucide-react";

export interface ProductFormInitialData {
  id?: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  basePrice: string;
  discountPrice: string;
  description: string;
  frameType: string;
  shape: string;
  material: string;
  gender: string;
  stockQuantity: string;
  isFeatured: boolean;
  imageUrl: string;
}

interface ProductFormProps {
  mode: "create" | "edit";
  initialData?: ProductFormInitialData;
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 860;
        const maxH = 680;
        let w = img.width;
        let h = img.height;
        if (w > maxW || h > maxH) {
          const ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL("image/webp", 0.82);
        resolve(webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProductForm({ mode, initialData }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<ProductFormInitialData>(
    initialData || {
      name: "",
      slug: "",
      brand: "Hassan Signature",
      category: "eyeglasses",
      basePrice: "2999",
      discountPrice: "",
      description: "",
      frameType: "Full Rim",
      shape: "Rectangle",
      material: "Acetate",
      gender: "Unisex",
      stockQuantity: "15",
      isFeatured: false,
      imageUrl:
        "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=800&q=80",
    }
  );

  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");

  const handleNameChange = (val: string) => {
    if (mode === "create") {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setFormData({ ...formData, name: val, slug });
    } else {
      setFormData({ ...formData, name: val });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setFormData((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err: any) {
      setError(err.message || "Could not process selected photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "edit" && initialData?.id
          ? `/api/admin/products/${initialData.id}`
          : "/api/admin/products";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#1B2A4A]">
            {mode === "edit" ? "Edit Eyewear Product" : "Add New Eyewear Product"}
          </h1>
          <p className="text-xs text-slate-500">
            {mode === "edit"
              ? "Update pricing, stock, specifications, or upload a new frame photo"
              : "Create a new frame, sunglasses, or contact lens entry"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6"
      >
        {/* Product Photo Upload + URL + Live Preview */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative w-28 h-24 rounded-2xl overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
            {formData.imageUrl ? (
              <Image
                src={formData.imageUrl}
                alt="Preview"
                fill
                unoptimized={formData.imageUrl.startsWith("data:")}
                className="object-cover"
              />
            ) : (
              <ImageIcon className="w-8 h-8 text-slate-300" />
            )}
          </div>

          <div className="flex-1 w-full space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800">
                Product Photo (Upload from Gallery/Computer or Paste URL)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F15A24] hover:bg-[#d94b1a] text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingPhoto ? "Compressing..." : "Upload Photo"}</span>
              </button>
            </div>

            <input
              type="text"
              placeholder="Or paste any https:// image link..."
              value={formData.imageUrl.startsWith("data:") ? "" : formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs"
            />
            {formData.imageUrl.startsWith("data:") && (
              <span className="text-[11px] text-emerald-600 font-semibold block">
                Uploaded photo compressed & ready to save!
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Product Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dior Titanium Aviator Classic"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-[#F15A24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL Slug <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Brand</label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="eyeglasses">Eyeglasses</option>
              <option value="sunglasses">Sunglasses</option>
              <option value="contact-lenses">Contact Lenses</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Gender Target</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="Unisex">Unisex</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Base Price (PKR) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              value={formData.basePrice}
              onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Sale / Discount Price (Optional)
            </label>
            <input
              type="number"
              placeholder="Leave empty if no sale"
              value={formData.discountPrice}
              onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Stock Quantity</label>
            <input
              type="number"
              min={0}
              value={formData.stockQuantity}
              onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Shape</label>
            <select
              value={formData.shape}
              onChange={(e) => setFormData({ ...formData, shape: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="Rectangle">Rectangle</option>
              <option value="Square">Square</option>
              <option value="Round">Round</option>
              <option value="Aviator">Aviator</option>
              <option value="Cat Eye">Cat Eye</option>
              <option value="Geometric">Geometric</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Material</label>
            <input
              type="text"
              value={formData.material}
              onChange={(e) => setFormData({ ...formData, material: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Frame Type</label>
            <select
              value={formData.frameType}
              onChange={(e) => setFormData({ ...formData, frameType: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="Full Rim">Full Rim</option>
              <option value="Half Rim">Half Rim</option>
              <option value="Rimless">Rimless</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.isFeatured}
            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
            className="rounded accent-[#F15A24]"
          />
          <span>Show in Homepage Featured Best-Sellers</span>
        </label>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Product Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            required
            placeholder="Detailed description of optical craftsmanship, hinges, and wear comfort..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:border-[#F15A24]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-[#1B2A4A] hover:bg-[#F15A24] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>
            {loading
              ? "Saving Product..."
              : mode === "edit"
              ? "Save Changes"
              : "Save & Publish to Store"}
          </span>
        </button>
      </form>
    </div>
  );
}
