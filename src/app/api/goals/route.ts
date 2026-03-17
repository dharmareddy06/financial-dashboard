import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Goal from "@/models/Goal";
import { jwtVerify } from "jose";

import { verifyToken } from "@/lib/auth";

async function getUserIdFromToken(req: Request) {
  const token = req.headers.get("cookie")?.split("; ").find(c => c.startsWith("token="))?.split("=")[1];
  if (!token) return null;
  try {
    const payload = await verifyToken(token);
    let userId = payload?.userId;
    if (!userId) return null;

    if (typeof userId === 'object' && userId !== null) {
      const u = userId as any;
      if (u.buffer && typeof u.buffer === 'object') {
        userId = Object.values(u.buffer)
          .map((val: any) => val.toString(16).padStart(2, '0'))
          .join('');
      } else {
        userId = u.toString();
      }
    }
    return (typeof userId === 'string') ? userId : null;
  } catch (e) {
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromToken(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const goals = await Goal.find({ userId }).sort({ createdAt: -1 });
    return NextResponse.json(goals);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromToken(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, targetAmount, deadline } = await req.json();

    if (!title || !targetAmount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();
    const newGoal = new Goal({
      userId,
      title,
      targetAmount,
      deadline,
    });

    await newGoal.save();
    return NextResponse.json(newGoal, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
