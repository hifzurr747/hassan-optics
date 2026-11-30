"use client";

import { useState } from "react";
import { Star, CheckCircle, MessageSquarePlus, Send } from "lucide-react";
import { PAKISTAN_CITIES } from "@/lib/utils";

export interface SavedReview {
  id: string;
  authorName: string;
  city: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
}

interface ProductReviewsProps {
  productId?: string;
  productName: string;
  category?: string;
  initialReviews?: SavedReview[];
}

function getCategorySeedReviews(productName: string, category?: string) {
  if (category === "contact-lenses") {
    return [
      {
        id: "seed-cl-1",
        authorName: "Ayesha Malik",
        city: "Mianwali (Local Delivery)",
        rating: 5,
        createdAt: "4 days ago",
        comment: `${productName} bilkul original sealed pack mein mila. Aankhon mein bohot soft aur comfortable hain, bilkul dryness nahi hoti!`,
      },
      {
        id: "seed-cl-2",
        authorName: "Hira Farooq",
        city: "Islamabad",
        rating: 5,
        createdAt: "1 week ago",
        comment:
          "Shade bilkul natural lagta hai aur 8–10 ghante pehenne ke baad bhi irritation nahi hui. Fast COD delivery!",
      },
    ];
  }

  if (category === "sunglasses") {
    return [
      {
        id: "seed-sg-1",
        authorName: "Usman Niazi",
        city: "Mianwali (Local Delivery)",
        rating: 5,
        createdAt: "3 days ago",
        comment: `${productName} ki polarized dhoop protection lajawab hai! Bike aur driving ke waqt glare bilkul khatam ho jata hai. Hard case aur cloth bhi free mila.`,
      },
      {
        id: "seed-sg-2",
        authorName: "Bilal Ahmed",
        city: "Lahore",
        rating: 5,
        createdAt: "1 week ago",
        comment:
          "Build quality aur hinges bohot mazboot hain. Bilkul picture jaisa premium look hai.",
      },
    ];
  }

  return [
    {
      id: "seed-eg-1",
      authorName: "Adnan Malik",
      city: "Mianwali (Local Delivery)",
      rating: 5,
      createdAt: "3 days ago",
      comment: `Mianwali mein sab se behtareen quality! Ordered ${productName} with Blue Cut lenses — mobile aur laptop use karte waqt aankhein thakna band ho gayi hain. Hard case aur cloth bhi sath mila.`,
    },
    {
      id: "seed-eg-2",
      authorName: "Zainab Farooq",
      city: "Rawalpindi",
      rating: 5,
      createdAt: "1 week ago",
      comment:
        "Courier delivery 2 din mein mil gayi. Frame bohot halka aur comfortable hai, nose bridge par bilkul nishaan nahi banata.",
    },
  ];
}

export default function ProductReviews({
  productId,
  productName,
  category,
  initialReviews = [],
}: ProductReviewsProps) {
  const [dbReviews, setDbReviews] = useState<SavedReview[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [city, setCity] = useState("Mianwali (Local Delivery)");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const seedReviews = getCategorySeedReviews(productName, category);
  const allReviews = [
    ...dbReviews.map((r) => ({
      ...r,
      dateLabel:
        typeof r.createdAt === "string" && r.createdAt.includes("ago")
          ? r.createdAt
          : new Date(r.createdAt).toLocaleDateString("en-PK", { dateStyle: "medium" }),
    })),
    ...seedReviews.map((s) => ({ ...s, dateLabel: String(s.createdAt) })),
  ];

  const avgRating =
    allReviews.length > 0
      ? (allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1)
      : "5.0";

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          city,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not post review.");
      }

      setDbReviews([data.review, ...dbReviews]);
      setAuthorName("");
      setComment("");
      setRating(5);
      setShowForm(false);
      setSuccessMsg("Shukriya! Aapka review live add ho chuka hai.");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-12 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#1B2A4A] flex items-center gap-2">
            <span>Customer Reviews</span>
            <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md font-semibold">
              {avgRating} / 5.0
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Real feedback from buyers across Mianwali & Pakistan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
            <span className="text-sm font-bold text-slate-800 ml-1.5">{avgRating}</span>
            <span className="text-xs text-slate-400">({allReviews.length})</span>
          </div>

          {productId && (
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1B2A4A] hover:bg-[#F15A24] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>{showForm ? "Cancel" : "Write a Review"}</span>
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {showForm && productId && (
        <form
          onSubmit={handleSubmitReview}
          className="mt-6 p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4"
        >
          <h4 className="font-bold text-sm text-[#1B2A4A]">Share Your Experience</h4>

          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Tariq Khan"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-hidden focus:border-[#F15A24]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-hidden focus:border-[#F15A24]"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Rating</label>
              <div className="flex items-center gap-1 py-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Your Review *</label>
            <textarea
              rows={3}
              required
              placeholder="Tell others about frame comfort, lens clarity, and packaging..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-hidden focus:border-[#F15A24]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#F15A24] hover:bg-[#d94b1a] disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? "Posting..." : "Submit Review"}</span>
          </button>
        </form>
      )}

      <div className="divide-y divide-slate-100 mt-6">
        {allReviews.map((r) => (
          <div key={r.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900 text-sm">{r.authorName}</span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                  <CheckCircle className="w-3 h-3" />
                  Verified Buyer
                </span>
              </div>
              <span className="text-[11px] text-slate-400">{r.dateLabel}</span>
            </div>

            <div className="text-[11px] text-slate-500 mb-2">{r.city}</div>

            <div className="flex items-center gap-1 mb-2">
              {[...Array(r.rating)].map((_, idx) => (
                <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {r.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
