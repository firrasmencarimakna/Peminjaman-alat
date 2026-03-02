import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where: any = {};
  if (session.user.role === "PEMINJAM") {
    where.userId = session.user.id;
  }

  const loans = await prisma.loan.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      equipment: { select: { name: true, category: true } },
      approvedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(loans);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    console.log("POST /api/loans - Session:", JSON.stringify(session));

    if (!session) {
      console.log("POST /api/loans - No Session found");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("POST /api/loans - Request Body:", JSON.stringify(body));

    const { equipmentId, expectedReturn, userId, status, returnDate, quantity = 1 } = body;

    // If Admin, they can specify userId manually
    const targetUserId = session.user.role === "ADMIN" && userId ? userId : session.user.id;

    // Check if equipment is available
    const equipment = await prisma.equipment.findUnique({
      where: { id: equipmentId },
    });

    if (!equipment) {
      return NextResponse.json({ error: "Alat tidak ditemukan" }, { status: 404 });
    }

    const initialStatus = status || (session.user.role === "ADMIN" ? "APPROVED" : "PENDING");

    if (initialStatus !== "RETURNED") {
      if (equipment.stock < quantity) {
        return NextResponse.json({ error: `Stok tidak mencukupi (Tersedia: ${equipment.stock})` }, { status: 400 });
      }

      // 3-Item Total Limit Check for Borrowers
      if (session.user.role === "PEMINJAM") {
        const activeLoans = await prisma.loan.findMany({
          where: {
            userId: targetUserId,
            status: { in: ["PENDING", "APPROVED", "OVERDUE"] }
          },
          select: { quantity: true }
        });

        const currentTotalQuantity = activeLoans.reduce((sum, l) => sum + (Number(l.quantity) || 1), 0);
        
        if (currentTotalQuantity + Number(quantity) > 3) {
          return NextResponse.json({ 
            error: `Batas tercapai! Anda hanya dapat meminjam maksimal 3 barang secara total. (Saat ini meminjam: ${currentTotalQuantity}, Sisa kuota: ${Math.max(0, 3 - currentTotalQuantity)})` 
          }, { status: 400 });
        }
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the loan
      const loan = await tx.loan.create({
        data: {
          userId: targetUserId,
          equipmentId,
          expectedReturn: new Date(expectedReturn),
          returnDate: initialStatus === "RETURNED" ? new Date(returnDate || Date.now()) : null,
          status: initialStatus,
          quantity: Number(quantity),
          approvedById: initialStatus === "APPROVED" ? session.user.id : null,
        } as any,
      });

      // 2. Update stock if approved
      if (initialStatus === "APPROVED") {
        await tx.equipment.update({
          where: { id: equipmentId },
          data: {
            stock: { decrement: Number(quantity) },
            status: (equipment.stock - Number(quantity)) === 0 ? "BORROWED" : equipment.status
          }
        });

        await tx.log.create({
          data: {
            userId: session.user.id,
            action: "CREATE_LOAN_APPROVED",
            details: `Admin created approved loan ${loan.id} for equipment ${equipmentId} (Quantity: ${quantity}). Stock decremented.`,
          },
        });
      } else if (initialStatus === "RETURNED") {
        // Special case for manual "already returned" entry by admin
        // No stock change needed if it's created as returned, but let's log it
        await tx.log.create({
          data: {
            userId: session.user.id,
            action: "CREATE_LOAN_RETURNED",
            details: `Admin created already returned loan ${loan.id} for equipment ${equipmentId}.`,
          },
        });
      } else {
        await tx.log.create({
          data: {
            userId: session.user.id,
            action: "CREATE_LOAN_PENDING",
            details: `Loan ${loan.id} requested for equipment ${equipmentId} (Quantity: ${quantity}).`,
          },
        });
      }

      return loan;
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("POST /api/loans - Error:", error);
    return NextResponse.json({ error: error.message || "Something went wrong" }, { status: 500 });
  }
}
