import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    if (!productId) {
      return NextResponse.json({ reviews: [] });
    }
    const reviews = await prisma.productReview.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    return NextResponse.json({ reviews });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, authorName, city, rating, comment } = body;

    if (!productId || !authorName?.trim() || !comment?.trim()) {
      return NextResponse.json(
        { error: "Please enter your name and review comment." },
        { status: 400 }
      );
    }

    if (String(comment).trim().length < 6) {
      return NextResponse.json(
        { error: "Review should be at least 6 characters long." },
        { status: 400 }
      );
    }

    const safeRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

    const created = await prisma.productReview.create({
      data: {
        productId: String(productId),
        authorName: String(authorName).trim().slice(0, 60),
        city: city ? String(city).trim().slice(0, 60) : "Mianwali",
        rating: safeRating,
        comment: String(comment).trim().slice(0, 1000),
      },
    });

    return NextResponse.json({ success: true, review: created });
  } catch (error: any) {
    console.error("Review submission failed:", error);
    return NextResponse.json(
      { error: "Failed to submit review. Please try again." },
      { status: 500 }
    );
  }
}
