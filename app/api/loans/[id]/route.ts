import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { action, ...updateData } = await req.json(); // "APPROVE", "REJECT", "RETURN", or raw data

  const loan = await prisma.loan.findUnique({
    where: { id },
    include: { equipment: true },
  });

  if (!loan) return NextResponse.json({ error: "Loan not found" }, { status: 404 });

  // Handle Action-based updates
  if (action === "APPROVE") {
    if (session.user.role !== "ADMIN" && session.user.role !== "PETUGAS") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if ((loan.equipment as any).stock < (loan as any).quantity) {
      return NextResponse.json({ error: `Gagal menyetujui: Stok tidak mencukupi (Tersedia: ${(loan.equipment as any).stock})` }, { status: 400 });
    }

    const newStock = (loan.equipment as any).stock - (loan as any).quantity;
    
    await prisma.$transaction([
      prisma.loan.update({
        where: { id },
        data: { status: "APPROVED", approvedById: session.user.id },
      }),
      prisma.equipment.update({
        where: { id: loan.equipmentId },
        data: { 
          stock: newStock,
          status: newStock === 0 ? "BORROWED" : (loan.equipment as any).status
        } as any,
      }),
      prisma.log.create({
        data: {
          userId: session.user.id,
          action: "APPROVE_LOAN",
          details: `Approved loan ${id} for equipment ${loan.equipmentId}`,
        },
      }),
    ]);
  } else if (action === "REJECT") {
    if (session.user.role !== "ADMIN" && session.user.role !== "PETUGAS") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await prisma.loan.update({
      where: { id },
      data: { status: "REJECTED" },
    });
  } else if (action === "RETURN") {
    if (session.user.role !== "ADMIN" && session.user.role !== "PETUGAS" && loan.userId !== session.user.id) {
      return NextResponse.json({ error: "Hanya Admin, Petugas, atau Peminjam terkait yang dapat menandai pengembalian" }, { status: 403 });
    }
    const returnDate = new Date();
    const expectedReturn = new Date(loan.expectedReturn);
    
    // Calculate Fine (5000 per day)
    let fine = 0;
    if (returnDate > expectedReturn) {
      const diffTime = Math.abs(returnDate.getTime() - expectedReturn.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fine = diffDays * 5000;
    }

    await prisma.$transaction([
      prisma.loan.update({
        where: { id },
        data: { 
          status: "RETURNED", 
          returnDate: returnDate,
          fine: fine
        } as any,
      }),
      prisma.equipment.update({
        where: { id: loan.equipmentId },
        data: { 
          stock: (loan.equipment as any).stock + (loan as any).quantity,
          status: "AVAILABLE" 
        } as any,
      }),
      prisma.log.create({
        data: {
          userId: session.user.id,
          action: "RETURN_EQUIPMENT",
          details: `Returned equipment ${loan.equipmentId} from loan ${id}`,
        },
      }),
    ]);
  } else if (session.user.role === "ADMIN") {
    // Basic CRUD update for Admin
    const data: any = {};
    if (updateData.status) data.status = updateData.status;
    if (updateData.expectedReturn) data.expectedReturn = new Date(updateData.expectedReturn);
    if (updateData.loanDate) data.loanDate = new Date(updateData.loanDate);
    if (updateData.returnDate) data.returnDate = new Date(updateData.returnDate);
    
    // Check if status changed and update stock
    if (updateData.status && updateData.status !== loan.status) {
      const oldStatus = loan.status;
      const newStatus = updateData.status;

      // Transitions that DECREASE stock
      const isDecreasing = (oldStatus === "PENDING" || oldStatus === "REJECTED") && 
                           (newStatus === "APPROVED" || newStatus === "OVERDUE");
      
      // Transitions that INCREASE stock
      const isIncreasing = (oldStatus === "APPROVED" || oldStatus === "OVERDUE") && 
                           (newStatus === "RETURNED" || newStatus === "REJECTED" || newStatus === "PENDING");

      if (isDecreasing) {
        if ((loan.equipment as any).stock < (loan as any).quantity) {
          return NextResponse.json({ error: `Stok tidak mencukupi (Tersedia: ${(loan.equipment as any).stock})` }, { status: 400 });
        }
        await prisma.$transaction([
          prisma.loan.update({ where: { id }, data }),
          prisma.equipment.update({
            where: { id: loan.equipmentId },
            data: { 
              stock: { decrement: (loan as any).quantity },
              status: (loan.equipment.stock - (loan as any).quantity) === 0 ? "BORROWED" : loan.equipment.status
            } as any
          }),
        ]);
      } else if (isIncreasing) {
        await prisma.$transaction([
          prisma.loan.update({ where: { id }, data }),
          prisma.equipment.update({
            where: { id: loan.equipmentId },
            data: { 
              stock: { increment: (loan as any).quantity },
              status: "AVAILABLE"
            } as any
          }),
        ]);
      } else {
        await prisma.loan.update({ where: { id }, data });
      }
    } else {
      await prisma.loan.update({ where: { id }, data });
    }
  } else {
    // If none of the above (e.g. Petugas trying to do raw update or unknown action)
    return NextResponse.json({ error: "Unauthorized or Invalid Action" }, { status: 401 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  
  const loan = await prisma.loan.findUnique({
    where: { id },
    include: { equipment: true }
  });

  if (!loan) return NextResponse.json({ error: "Loan not found" }, { status: 404 });

  // If deleted loan was active (APPROVED/OVERDUE), restore stock
  if (loan.status === "APPROVED" || loan.status === "OVERDUE") {
    await prisma.$transaction([
      prisma.loan.delete({ where: { id } }),
      prisma.equipment.update({
        where: { id: loan.equipmentId },
        data: { 
          stock: { increment: (loan as any).quantity },
          status: "AVAILABLE"
        } as any
      }),
      prisma.log.create({
        data: {
          userId: session.user.id,
          action: "DELETE_LOAN_RESTORE_STOCK",
          details: `Deleted loan ${id} and restored stock (${(loan as any).quantity}) for equipment ${loan.equipmentId}`,
        },
      }),
    ]);
  } else {
    await prisma.loan.delete({ where: { id } });
  }
  
  return NextResponse.json({ success: true });
}
