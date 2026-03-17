import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Goal from "@/models/Goal";
import { jwtVerify } from "jose";

import { verifyToken } from "@/lib/auth";
import mongoose from "mongoose";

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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getUserIdFromToken(req);
    console.log("PATCH Goal - UserID:", userId, "GoalID:", id);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { currentAmount } = await req.json();
    await connectDB();

    const goal = await Goal.findOneAndUpdate(
      { 
        _id: new mongoose.Types.ObjectId(id), 
        userId: new mongoose.Types.ObjectId(userId) 
      },
      { currentAmount },
      { new: true }
    );

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    return NextResponse.json(goal);
  } catch (error: any) {
    console.error("PATCH Goal - Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getUserIdFromToken(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const goal = await Goal.findOneAndDelete({ 
      _id: new mongoose.Types.ObjectId(id), 
      userId: new mongoose.Types.ObjectId(userId) 
    });

    if (!goal) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

    return NextResponse.json({ message: "Goal deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
