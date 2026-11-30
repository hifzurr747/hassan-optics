import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, contact, subject, message } = body;

    if (!name?.trim() || !contact?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Please fill in your name, phone/email contact, and message." },
        { status: 400 }
      );
    }

    if (String(message).trim().length < 5) {
      return NextResponse.json(
        { error: "Please enter a clear message (at least 5 characters)." },
        { status: 400 }
      );
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: String(name).trim().slice(0, 100),
        contact: String(contact).trim().slice(0, 120),
        subject: subject ? String(subject).trim().slice(0, 80) : "Order Inquiry",
        message: String(message).trim().slice(0, 2000),
        status: "UNREAD",
      },
    });

    return NextResponse.json({ success: true, id: saved.id });
  } catch (error: any) {
    console.error("Failed to save contact message:", error);
    return NextResponse.json(
      { error: "Failed to submit message. Please try again or reach us on WhatsApp." },
      { status: 500 }
    );
  }
}
