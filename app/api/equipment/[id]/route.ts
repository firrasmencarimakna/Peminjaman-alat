import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { name, description, image, stock, status, categoryId } = await req.json();

  let finalStatusValue = status;
  const newStockValue = stock !== undefined ? Number(stock) : undefined;

  if (newStockValue !== undefined) {
    if (newStockValue === 0 && (status === "AVAILABLE" || !status)) {
      finalStatusValue = "BORROWED";
    } else if (newStockValue > 0 && (status === "BORROWED" || !status)) {
      finalStatusValue = "AVAILABLE";
    }
  }

  const item = await prisma.equipment.update({
    where: { id },
    data: { 
      name, 
      description, 
      image, 
      stock: newStockValue, 
      status: finalStatusValue, 
      categoryId 
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.equipment.delete({
    where: { id },
  });
  return NextResponse.json({ success: true });
}
