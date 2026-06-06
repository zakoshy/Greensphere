import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, updatePointsForUser } from "@/lib/db";

// GET /api/reports/[id] - Retrieve single detailed report
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const report = db.reports.find(r => r.id === id);

    if (!report) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PATCH /api/reports/[id] - Allows editing (like admin updating status, escalating, flagging, rating severity, etc.)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = await req.json();
    const {
      status, // 'Pending' | 'Under Review' | 'Accepted' | 'Resolved' | 'Rejected'
      authority,
      flagged,
      severity,
      notes, // notes for timeline update
      sharesIncrement
    } = payload;

    const db = getDb();
    const reportIndex = db.reports.findIndex(r => r.id === id);

    if (reportIndex === -1) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    const report = db.reports[reportIndex];

    // Handle shares increase
    if (sharesIncrement) {
      report.shares = (report.shares || 0) + 1;
      // Award shares points to original reporter
      updatePointsForUser(report.userId, 5, db); // 5 points per share!
      
      // Add notification for share action
      db.notifications.push({
        id: "notif-" + Math.random().toString(36).substring(2, 11),
        userId: report.userId,
        title: "Report Shared! 📢",
        body: `Your anonymous report was shared! You earned 5 points.`,
        type: "like",
        read: false,
        createdAt: new Date().toISOString()
      });

      saveDb(db);
      return NextResponse.json({ success: true, report });
    }

    // Otherwise administrator actions
    const oldStatus = report.status;

    if (status) {
      report.status = status;
    }
    if (authority) {
      report.authority = authority;
    }
    if (flagged !== undefined) {
      report.flagged = flagged;
    }
    if (severity !== undefined) {
      report.severity = Number(severity);
    }

    // If status changed or notes provided, append to history timeline
    if (status && status !== oldStatus) {
      const timelineNotes = notes || `Status updated to ${status} by ecological authorities.`;
      report.timeline.push({
        status: status,
        notes: timelineNotes,
        date: new Date().toISOString()
      });

      // Special points system upgrade: If status changes to Resolved, give the original reporter 100 points!
      if (status === "Resolved") {
        updatePointsForUser(report.userId, 100, db); // 100 points reward!

        db.notifications.push({
          id: "notif-" + Math.random().toString(36).substring(2, 11),
          userId: report.userId,
          title: "Report Resolved! 🎉",
          body: `Status updated to RESOLVED! You achieved "+100 Points" for this eco action!`,
          type: "status",
          read: false,
          createdAt: new Date().toISOString()
        });
      } else {
        // Notification for general status change
        db.notifications.push({
          id: "notif-" + Math.random().toString(36).substring(2, 11),
          userId: report.userId,
          title: `Status Update: ${status} 📍`,
          body: `Your anonymous pollution report is now: ${status}. Notes: ${timelineNotes}`,
          type: "status",
          read: false,
          createdAt: new Date().toISOString()
        });
      }
    } else if (notes) {
      // Just append timeline notes
      report.timeline.push({
        status: report.status,
        notes: notes,
        date: new Date().toISOString()
      });
    }

    saveDb(db);
    return NextResponse.json({ success: true, report });

  } catch (error: any) {
    console.error("PATCH report API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE /api/reports/[id] - Admin removes a report
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const lenBefore = db.reports.length;
    db.reports = db.reports.filter(r => r.id !== id);

    if (db.reports.length === lenBefore) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    saveDb(db);
    return NextResponse.json({ success: true, message: "Report deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
