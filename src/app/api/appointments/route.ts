import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { isValidPakistanPhone, normalizePakistanPhone } from "@/lib/utils";

async function generateNextAppointmentRef(): Promise<string> {
  const all = await prisma.eyeTestAppointment.findMany({
    select: { appointmentRef: true },
  });
  let maxNum = 800;
  for (const a of all) {
    const m = /^ETA-(\d+)$/i.exec(a.appointmentRef);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `ETA-${maxNum + 1}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerName, phone, appointmentDate, timeSlot, preferredBranch, notes } = body;

    if (!customerName?.trim() || !phone?.trim() || !appointmentDate || !timeSlot) {
      return NextResponse.json(
        { error: "Please fill in your name, contact phone, date, and time slot." },
        { status: 400 }
      );
    }

    if (!isValidPakistanPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-digit Pakistani phone number (e.g. 0311-0073721)." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${appointmentDate}T00:00:00`);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Invalid appointment date." }, { status: 400 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsedDate < today) {
      return NextResponse.json(
        { error: "Past dates cannot be booked. Please choose today or an upcoming date." },
        { status: 400 }
      );
    }

    // Friday timings check (Friday = 5: store opens at 3:00 PM)
    if (parsedDate.getDay() === 5 && String(timeSlot).includes("AM") || (parsedDate.getDay() === 5 && String(timeSlot).startsWith("12:"))) {
      return NextResponse.json(
        { error: "Jummah (Friday) ko store dopehar 3:00 PM se raat 9:00 PM tak khulta hai. Baraye meharbani 3:30 PM ke baad wala slot select karein." },
        { status: 400 }
      );
    }

    // Prevent double-booking same date & timeSlot
    const dayStart = new Date(`${appointmentDate}T00:00:00.000Z`);
    const dayEnd = new Date(`${appointmentDate}T23:59:59.999Z`);
    const existingSlot = await prisma.eyeTestAppointment.findFirst({
      where: {
        appointmentDate: { gte: dayStart, lte: dayEnd },
        timeSlot,
        status: { not: "CANCELLED" },
      },
    });

    if (existingSlot) {
      return NextResponse.json(
        { error: `Yeh time slot (${timeSlot}) is tareekh par pehle hi book ho chuka hai. Baraye meharbani koi doosra slot select karein.` },
        { status: 409 }
      );
    }

    const normalized = normalizePakistanPhone(phone);
    const formattedPhone = `${normalized.slice(0, 4)}-${normalized.slice(4)}`;

    let appointment: any = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      const baseRef = await generateNextAppointmentRef();
      const candidateRef =
        attempt === 0
          ? baseRef
          : `ETA-${parseInt(baseRef.replace("ETA-", ""), 10) + attempt}`;
      try {
        appointment = await prisma.eyeTestAppointment.create({
          data: {
            appointmentRef: candidateRef,
            customerName: customerName.trim(),
            phone: formattedPhone,
            appointmentDate: new Date(`${appointmentDate}T12:00:00.000Z`),
            timeSlot,
            preferredBranch: preferredBranch || "Faisal Plaza, Gulburg Chowk, Mianwali",
            status: "PENDING",
            notes: notes ? String(notes).trim() : null,
          },
        });
        break;
      } catch (err: any) {
        if (attempt === 3 || !String(err?.message || "").includes("Unique constraint")) {
          throw err;
        }
      }
    }

    return NextResponse.json({
      success: true,
      appointmentRef: appointment.appointmentRef,
      customerName: appointment.customerName,
      appointmentDate: appointment.appointmentDate,
      timeSlot: appointment.timeSlot,
    });
  } catch (error: any) {
    console.error("Appointment creation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to schedule appointment" },
      { status: 500 }
    );
  }
}
