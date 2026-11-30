import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { validatePromoCode } from "@/lib/promo";
import {
  calculateShipping,
  isValidPakistanPhone,
  normalizePakistanPhone,
  ADVANCE_PAYMENT_DISCOUNT,
  CUSTOM_PRESCRIPTION_LENS_PRICE,
} from "@/lib/utils";
import { createOrderReceiptToken } from "@/lib/adminAuth";

async function generateNextOrderId(): Promise<string> {
  const recentOrders = await prisma.order.findMany({
    select: { id: true },
  });
  let maxNum = 1000;
  for (const o of recentOrders) {
    const match = /^HO-(\d+)$/i.exec(o.id);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `HO-${maxNum + 1}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName,
      phone,
      email,
      city,
      address,
      orderNotes,
      discountCode,
      paymentMethod,
      transactionRef,
      items,
    } = body;

    if (!customerName?.trim() || !phone?.trim() || !address?.trim() || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Please provide your full name, phone number, delivery address, and at least one item." },
        { status: 400 }
      );
    }

    if (!isValidPakistanPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-digit Pakistani mobile number (e.g. 0311-0073721)." },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePakistanPhone(phone);
    const formattedPhone = `${normalizedPhone.slice(0, 4)}-${normalizedPhone.slice(4)}`;

    const allowedMethods = ["COD", "JAZZCASH", "EASYPAISA"];
    const resolvedMethod = allowedMethods.includes(String(paymentMethod || "COD").toUpperCase())
      ? String(paymentMethod || "COD").toUpperCase()
      : "COD";

    if ((resolvedMethod === "JAZZCASH" || resolvedMethod === "EASYPAISA") && !String(transactionRef || "").trim()) {
      return NextResponse.json(
        { error: `Please enter your ${resolvedMethod} Transaction ID (TID) or sender number.` },
        { status: 400 }
      );
    }

    // Fetch official lens options from database for authoritative pricing
    const dbLensOptions = await prisma.lensOption.findMany();

    let serverSubtotal = 0;
    const resolvedItems: Array<{
      productId: string;
      productName: string;
      brandName: string;
      selectedColor: string | null;
      lensOption: string;
      lensPrice: number;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }> = [];

    // Aggregate quantities per product to validate total stock properly
    const requestedQtyByProduct = new Map<string, number>();

    for (const item of items) {
      const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const found = await prisma.product.findFirst({
        where: {
          OR: [{ id: String(item.productId || "") }, { slug: String(item.productId || "") }],
        },
      });

      if (!found) {
        return NextResponse.json(
          { error: `Product "${item.productName || "item"}" is no longer available.` },
          { status: 400 }
        );
      }

      const totalWanted = (requestedQtyByProduct.get(found.id) || 0) + quantity;
      if (found.stockQuantity < totalWanted) {
        return NextResponse.json(
          {
            error:
              found.stockQuantity <= 0
                ? `"${found.name}" is currently Out of Stock.`
                : `Only ${found.stockQuantity} unit(s) of "${found.name}" left in stock.`,
          },
          { status: 400 }
        );
      }
      requestedQtyByProduct.set(found.id, totalWanted);

      const unitPrice = found.discountPrice ?? found.basePrice;
      let lensPrice = 0;
      let lensLabel = String(item.lensOption || "Standard").trim();

      if (found.category === "eyeglasses") {
        if (lensLabel.startsWith("Custom Prescription")) {
          lensPrice = CUSTOM_PRESCRIPTION_LENS_PRICE;
        } else {
          const matchedLens = dbLensOptions.find(
            (l) => l.name.toLowerCase() === lensLabel.toLowerCase()
          );
          if (matchedLens) {
            lensPrice = matchedLens.price;
            lensLabel = matchedLens.name;
          } else {
            lensPrice = 0;
            lensLabel = "Frame Only";
          }
        }
      } else if (found.category === "sunglasses") {
        lensPrice = 0;
        lensLabel = "UV400 Polarized (Included)";
      } else {
        lensPrice = 0;
        lensLabel = lensLabel || "Standard Pack";
      }

      const itemTotal = (unitPrice + lensPrice) * quantity;
      serverSubtotal += itemTotal;

      resolvedItems.push({
        productId: found.id,
        productName: found.name,
        brandName: found.brand,
        selectedColor: item.selectedColor ? String(item.selectedColor).trim() : null,
        lensOption: lensLabel,
        lensPrice,
        unitPrice,
        quantity,
        totalPrice: itemTotal,
      });
    }

    // Server-side promo validation
    let validCode: string | null = null;
    let promoDiscount = 0;
    let promoFreeShip = false;

    if (discountCode && String(discountCode).trim()) {
      const promoRes = validatePromoCode(String(discountCode), serverSubtotal);
      if (promoRes.valid) {
        validCode = promoRes.code;
        promoDiscount = promoRes.discount;
        promoFreeShip = Boolean(promoRes.isFreeShipping);
      }
    }

    const advanceDiscount =
      (resolvedMethod === "JAZZCASH" || resolvedMethod === "EASYPAISA") && serverSubtotal >= 1500
        ? ADVANCE_PAYMENT_DISCOUNT
        : 0;

    const totalDiscount = promoDiscount + advanceDiscount;
    const serverShippingFee = promoFreeShip ? 0 : calculateShipping(serverSubtotal);
    const serverTotalAmount = Math.max(0, serverSubtotal - totalDiscount + serverShippingFee);

    const combinedNotesParts: string[] = [];
    if (orderNotes && String(orderNotes).trim()) {
      combinedNotesParts.push(String(orderNotes).trim());
    }
    if (transactionRef && String(transactionRef).trim()) {
      combinedNotesParts.push(`[${resolvedMethod} TID: ${String(transactionRef).trim()}]`);
    }

    // Create order with collision-safe retry
    let createdOrder: { id: string } | null = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      const baseId = await generateNextOrderId();
      const candidateId =
        attempt === 0
          ? baseId
          : `HO-${parseInt(baseId.replace("HO-", ""), 10) + attempt}`;
      try {
        createdOrder = await prisma.order.create({
          data: {
            id: candidateId,
            customerName: customerName.trim(),
            phone: formattedPhone,
            email: email ? String(email).trim() : null,
            city: city ? String(city).trim() : "Mianwali (Local Delivery)",
            address: address.trim(),
            orderNotes: combinedNotesParts.length > 0 ? combinedNotesParts.join(" | ") : null,
            subtotal: serverSubtotal,
            shippingFee: serverShippingFee,
            discountCode:
              validCode && advanceDiscount > 0
                ? `${validCode}+ADV150`
                : validCode || (advanceDiscount > 0 ? "ADVANCE150" : null),
            discountAmount: totalDiscount,
            totalAmount: serverTotalAmount,
            paymentMethod: resolvedMethod,
            status: "CONFIRMED",
            items: {
              create: resolvedItems,
            },
            statusHistory: {
              create: [
                {
                  status: "Order Confirmed",
                  note:
                    resolvedMethod === "COD"
                      ? "Customer confirmed Cash on Delivery order via website."
                      : `Customer placed ${resolvedMethod} advance order (TID: ${String(transactionRef).trim()}).`,
                },
              ],
            },
          },
          select: { id: true },
        });
        break;
      } catch (err: any) {
        if (attempt === 3 || !String(err?.message || "").includes("Unique constraint")) {
          throw err;
        }
      }
    }

    if (!createdOrder) {
      throw new Error("Could not allocate unique Order ID");
    }

    // Decrement product stock quantities
    for (const [productId, qty] of requestedQtyByProduct.entries()) {
      await prisma.product
        .update({
          where: { id: productId },
          data: { stockQuantity: { decrement: qty } },
        })
        .catch(() => {});
    }

    const receiptToken = await createOrderReceiptToken(createdOrder.id);

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      receiptToken,
    });
  } catch (error: any) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to place order" },
      { status: 500 }
    );
  }
}
