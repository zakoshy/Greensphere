import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, updatePointsForUser } from "@/lib/db";

// POST /api/reports/[id]/interactions - Toggle interactions on a single report
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId, action, text } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required to track interactions" }, { status: 400 });
    }

    const db = getDb();
    const reportIndex = db.reports.findIndex(r => r.id === id);

    if (reportIndex === -1) {
      return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });
    }

    const report = db.reports[reportIndex];
    const user = db.users.find(u => u.id === userId);

    if (!user) {
      return NextResponse.json({ success: false, error: "User profile not found in EcoWatch" }, { status: 404 });
    }

    let pointsEarned = 0;
    let message = "";

    if (action === "like") {
      const isLiked = report.likes.includes(userId);
      if (isLiked) {
        // Untoggle like
        report.likes = report.likes.filter(uid => uid !== userId);
        // Withdraw like points from original poster (not the liker)
        updatePointsForUser(report.userId, -1, db);
        message = "Like removed";
      } else {
        // Toggle like
        report.likes.push(userId);
        // Liker likes: Award 1 point to original reporter
        updatePointsForUser(report.userId, 1, db);
        pointsEarned = 1;
        message = "Post liked successfully";

        // Notify the original poster (unless it's their own post)
        if (report.userId !== userId) {
          db.notifications.push({
            id: "notif-" + Math.random().toString(36).substring(2, 11),
            userId: report.userId,
            title: "Someone liked your report 👍",
            body: `An anonymous user liked your "${report.category}" report in ${report.city}. (+1 Point)`,
            type: "like",
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    } else if (action === "bookmark") {
      const isBookmarked = report.bookmarks.includes(userId);
      if (isBookmarked) {
        // Untoggle bookmark
        report.bookmarks = report.bookmarks.filter(uid => uid !== userId);
        updatePointsForUser(report.userId, -2, db);
        message = "Bookmark removed";
      } else {
        // Toggle bookmark
        report.bookmarks.push(userId);
        // Original reporter gains 2 points
        updatePointsForUser(report.userId, 2, db);
        pointsEarned = 2;
        message = "Report bookmarked successfully";

        // Notify original poster
        if (report.userId !== userId) {
          db.notifications.push({
            id: "notif-" + Math.random().toString(36).substring(2, 11),
            userId: report.userId,
            title: "Someone bookmarked your report 🔖",
            body: `Your report was bookmarked for reference. (+2 Points)`,
            type: "like",
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    } else if (action === "comment") {
      if (!text || text.trim() === "") {
        return NextResponse.json({ success: false, error: "Comment text is required" }, { status: 400 });
      }

      const commentId = "comment-" + Math.random().toString(36).substring(2, 11);
      const newComment = {
        id: commentId,
        userId: user.id,
        anonymousName: user.anonymousName,
        text: text.trim(),
        createdAt: new Date().toISOString()
      };

      report.comments.push(newComment);
      
      // Comment gives the original poster 3 points
      updatePointsForUser(report.userId, 3, db);
      pointsEarned = 3;
      message = "Comment added successfully";

      // Notify original poster
      if (report.userId !== userId) {
        db.notifications.push({
          id: "notif-" + Math.random().toString(36).substring(2, 11),
          userId: report.userId,
          title: "New Comment on your report! 💬",
          body: `"${user.anonymousName}" commented on your post: "${text.substring(0, 30)}..." (+3 Points)`,
          type: "comment",
          read: false,
          createdAt: new Date().toISOString()
        });
      }
    } else {
      return NextResponse.json({ success: false, error: "Invalid action type" }, { status: 400 });
    }

    saveDb(db);

    return NextResponse.json({
      success: true,
      message,
      report,
      pointsAddedToPost: pointsEarned
    });

  } catch (error: any) {
    console.error("Interactions post API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
