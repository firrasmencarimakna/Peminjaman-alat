import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const logs = await prisma.log.findMany({
    include: {
      user: { select: { name: true, role: true } },
    },
    orderBy: { timestamp: "desc" },
    take: 100,
  });
  return NextResponse.json(logs);
}
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url, `http://${req.headers.get("host") || "localhost"}`);
  const id = url.searchParams.get("id");
  console.log(`DELETE /api/logs - ID to delete: ${id || "ALL"}`);

  try {
    if (id) {
      // Delete single log - use deleteMany to avoid throwing if not found
      const result = await prisma.log.deleteMany({
        where: { id }
      });
      
      if (result.count === 0) {
        return NextResponse.json({ error: "Log tidak ditemukan" }, { status: 404 });
      }

      return NextResponse.json({ message: "Log deleted successfully" });
    } else {
      // Delete all logs
      await prisma.log.deleteMany({});
      return NextResponse.json({ message: "All logs cleared successfully" });
    }
  } catch (error: any) {
    console.error("DELETE /api/logs error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete logs" }, { status: 500 });
  }
}
