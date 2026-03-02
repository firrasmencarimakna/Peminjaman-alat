import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const equipment = await prisma.equipment.findMany({
    include: {
      category: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(equipment);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, description, image, stock, status, categoryId } = await req.json();
  const item = await prisma.equipment.create({
    data: { 
      name, 
      description, 
      image, 
      stock: stock ? Number(stock) : 1, 
      status, 
      categoryId 
    },
  });
  return NextResponse.json(item);
}
