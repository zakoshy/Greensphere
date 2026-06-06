import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";

// GET /api/notifications - Read all notifications for a specific user
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-reporter-1"; // Default to Muthoni for seamless exploration
    const db = getDb();

    const notifications = db.notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ success: true, notifications });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/notifications - Mark notifications as read
export async function POST(req: NextRequest) {
  try {
    const { userId, notificationId, markAll } = await req.json();
    const currentUserId = userId || "user-reporter-1";

    const db = getDb();

    if (markAll) {
      db.notifications.forEach(n => {
        if (n.userId === currentUserId) {
          n.read = true;
        }
      });
    } else if (notificationId) {
      const notif = db.notifications.find(n => n.id === notificationId);
      if (notif) {
        notif.read = true;
      }
    } else {
      return NextResponse.json({ success: false, error: "Missing action specifier" }, { status: 400 });
    }

    saveDb(db);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
