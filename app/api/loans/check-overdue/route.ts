import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "PETUGAS") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  try {
    // Find all APPROVED loans that are past their expected return date
    const overdueLoans = await prisma.loan.findMany({
      where: {
        status: "APPROVED",
        expectedReturn: {
          lt: now,
        },
      },
    });

    if (overdueLoans.length === 0) {
      return NextResponse.json({ message: "No overdue loans found", count: 0 });
    }

    // Update them to OVERDUE
    const result = await prisma.loan.updateMany({
      where: {
        id: {
          in: overdueLoans.map((l) => l.id),
        },
      },
      data: {
        status: "OVERDUE",
      },
    });

    // Log the activity
    await prisma.log.create({
      data: {
        userId: session.user.id,
        action: "CHECK_OVERDUE_AUTO",
        details: `Auto-checked overdue loans. Marked ${result.count} loans as OVERDUE.`,
      },
    });

    return NextResponse.json({ 
      message: `Successfully marked ${result.count} loans as OVERDUE`, 
      count: result.count 
    });
  } catch (error: any) {
    console.error("Check overdue error:", error);
    return NextResponse.json({ error: error.message || "Failed to check overdue loans" }, { status: 500 });
  }
}
