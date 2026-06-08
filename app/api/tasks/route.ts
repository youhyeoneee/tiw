import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const month = searchParams.get("month");

  if (date) {
    const tasks = await prisma.task.findMany({
      where: { date },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(tasks);
  }

  if (month) {
    // month = "YYYY-MM", return all dates in that month that have tasks
    const tasks = await prisma.task.findMany({
      where: { date: { startsWith: month } },
      select: { date: true },
      distinct: ["date"],
    });
    return NextResponse.json(tasks.map((t: { date: string }) => t.date));
  }

  return NextResponse.json({ error: "date or month param required" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { date, content } = body;

  if (!date || !content?.trim()) {
    return NextResponse.json({ error: "date and content are required" }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: { date, content: content.trim() },
  });
  return NextResponse.json(task, { status: 201 });
}
