import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, Voucher } from "@/lib/db";

// GET /api/vouchers - Retrieve vouchers of a user, or all vouchers for administrative scanning
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const db = getDb();

    let vouchers = [...db.vouchers];
    if (userId) {
      vouchers = vouchers.filter(v => v.userId === userId);
    }

    return NextResponse.json({ success: true, vouchers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/vouchers - Creates or redeems a voucher
export async function POST(req: NextRequest) {
  try {
    const { id, action } = await req.json(); // actions: 'redeem'
    const db = getDb();
    
    if (action === "redeem") {
      const vIdx = db.vouchers.findIndex(v => v.id === id);
      if (vIdx === -1) {
        return NextResponse.json({ success: false, error: "Voucher not found" }, { status: 404 });
      }

      const voucher = db.vouchers[vIdx];
      if (voucher.status === "Redeemed") {
        return NextResponse.json({ success: false, error: "Voucher already redeemed previously" }, { status: 400 });
      }

      voucher.status = "Redeemed";
      
      // Send notification of success redemption
      db.notifications.push({
        id: "notif-" + Math.random().toString(36).substring(2, 11),
        userId: voucher.userId,
        title: "Voucher Redeemed 🤝",
        body: `Your voucher code "${voucher.code}" of $${voucher.value} value has been successfully redeemed at an EcoWatch partner store!`,
        type: "voucher",
        read: false,
        createdAt: new Date().toISOString()
      });

      saveDb(db);
      return NextResponse.json({ success: true, voucher });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
