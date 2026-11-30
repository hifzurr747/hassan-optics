import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/adminAuth";

export async function POST(request: Request) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const { orderId, status, courierName, trackingNumber, note } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "Order ID and Status are required" },
        { status: 400 }
      );
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const wasCancelled = existingOrder.status === "CANCELLED";
    const isNowCancelled = status === "CANCELLED";

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        courierName: courierName || undefined,
        trackingNumber: trackingNumber || undefined,
        statusHistory: {
          create: {
            status,
            note: note || `Order status updated to ${status}`,
          },
        },
      },
    });

    // Restore stock if newly cancelled, or re-deduct if un-cancelled
    if (!wasCancelled && isNowCancelled) {
      for (const item of existingOrder.items) {
        if (item.productId) {
          await prisma.product
            .update({
              where: { id: item.productId },
              data: { stockQuantity: { increment: item.quantity } },
            })
            .catch(() => {});
        }
      }
    } else if (wasCancelled && !isNowCancelled) {
      for (const item of existingOrder.items) {
        if (item.productId) {
          await prisma.product
            .update({
              where: { id: item.productId },
              data: { stockQuantity: { decrement: item.quantity } },
            })
            .catch(() => {});
        }
      }
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update status" },
      { status: 500 }
    );
  }
}
