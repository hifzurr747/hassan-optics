import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/adminAuth";

export async function PATCH(request: Request) {
  const authError = await requireAdminApiAuth(request);
  if (authError) return authError;

  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ error: "Missing message ID or status" }, { status: 400 });
    }
    const updated = await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ success: true, message: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
