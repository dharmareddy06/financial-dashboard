import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function getUserIdFromToken(req: Request) {
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;
  
  const token = cookieHeader.split("; ").find(c => c.startsWith("token="))?.split("=")[1];
  if (!token) return null;
  
  try {
    const payload = await verifyToken(token);
    let userId = payload?.userId;
    
    if (!userId) return null;

    // Handle corruption where ObjectId became a nested buffer object during serialization
    if (typeof userId === 'object' && userId !== null) {
      const u = userId as any;
      if (u.buffer && typeof u.buffer === 'object') {
        userId = Object.values(u.buffer)
          .map((val: any) => val.toString(16).padStart(2, '0'))
          .join('');
        console.log("Recovered userId from buffer:", userId);
      } else {
        userId = u.toString();
        console.log("Converted object userId to string:", userId);
      }
    }

    return (typeof userId === 'string') ? userId : null;
  } catch (err) {
    console.error("Token verification failed:", err);
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromToken(req);
    console.log("GET /api/transactions - userId:", userId);

    if (!userId) {
      console.warn("GET /api/transactions - Unauthorized");
      return new Response(JSON.stringify({ error: "Unauthorized" }), { 
        status: 401, 
        headers: { "Content-Type": "application/json" } 
      });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    
    const query: any = { userId };
    if (type) query.type = type;

    const transactions = await Transaction.find(query).sort({ date: -1 }).lean();
    console.log("GET /api/transactions - found records:", transactions.length);

    return new Response(JSON.stringify(transactions), { 
      status: 200, 
      headers: { "Content-Type": "application/json" } 
    });
  } catch (error: any) {
    console.error("GET /api/transactions - error:", error.message);
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), { 
      status: 500, 
      headers: { "Content-Type": "application/json" } 
    });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromToken(req);
    console.log("POST /api/transactions - userId:", userId);

    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { 
        status: 401, 
        headers: { "Content-Type": "application/json" } 
      });
    }

    const body = await req.json();
    console.log("POST /api/transactions - body:", body);
    const { type, amount, category, description, date } = body;

    if (!type || amount === undefined || !category) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), { 
        status: 400, 
        headers: { "Content-Type": "application/json" } 
      });
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount)) {
      return new Response(JSON.stringify({ error: "Invalid amount" }), { 
        status: 400, 
        headers: { "Content-Type": "application/json" } 
      });
    }

    await connectDB();
    const newTransaction = new Transaction({
      userId,
      type,
      amount: numAmount,
      category,
      description,
      date: date || new Date(),
    });

    await newTransaction.save();
    console.log("POST /api/transactions - Created session success:", newTransaction._id);
    return new Response(JSON.stringify(newTransaction.toObject()), { 
      status: 201, 
      headers: { "Content-Type": "application/json" } 
    });
  } catch (error: any) {
    console.error("POST /api/transactions - error:", error.message);
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), { 
      status: 500, 
      headers: { "Content-Type": "application/json" } 
    });
  }
}
