import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, Report, updatePointsForUser } from "@/lib/db";

// GET /api/reports - Fetch all reports with rich filter / search capabilities
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.toLowerCase() || "";
    const category = searchParams.get("category") || "";
    const country = searchParams.get("country") || "";
    const city = searchParams.get("city") || "";
    const severityMinStr = searchParams.get("severityMin") || "";
    const severityMin = severityMinStr ? parseInt(severityMinStr, 10) : 0;
    const authorId = searchParams.get("authorId") || "";
    const bookmarksOnlyUserId = searchParams.get("bookmarkedBy") || "";

    const db = getDb();
    let filtered = [...db.reports];

    // Filter by flagged or unflagged posts (only show unflagged unless in admin view)
    const isAdminView = searchParams.get("isAdminView") === "true";
    if (!isAdminView) {
      filtered = filtered.filter(r => !r.flagged);
    }

    // Filter by bookmarks
    if (bookmarksOnlyUserId) {
      filtered = filtered.filter(r => r.bookmarks.includes(bookmarksOnlyUserId));
    }

    // Filter by author ID
    if (authorId) {
      filtered = filtered.filter(r => r.userId === authorId);
    }

    // Category filter
    if (category && category !== "All") {
      filtered = filtered.filter(r => r.category.toLowerCase() === category.toLowerCase());
    }

    // Country filter
    if (country && country !== "All") {
      filtered = filtered.filter(r => r.country.toLowerCase() === country.toLowerCase());
    }

    // City filter
    if (city && city !== "All") {
      filtered = filtered.filter(r => r.city.toLowerCase() === city.toLowerCase());
    }

    // Severity score filter
    if (severityMin > 0) {
      filtered = filtered.filter(r => r.severity >= severityMin);
    }

    // Global text search across Country, City, Category, Description, and Address
    if (search) {
      filtered = filtered.filter(r => 
        r.country.toLowerCase().includes(search) ||
        r.city.toLowerCase().includes(search) ||
        r.category.toLowerCase().includes(search) ||
        r.description.toLowerCase().includes(search) ||
        r.address.toLowerCase().includes(search)
      );
    }

    // Sort: Newest first by default, can configure trending
    const sort = searchParams.get("sort") || "newest";
    if (sort === "trending") {
      // Sort by combined (likes + comments + shares + bookmarks)
      filtered.sort((a, b) => {
        const scoreA = a.likes.length + a.comments.length * 3 + a.shares * 5 + a.bookmarks.length * 2;
        const scoreB = b.likes.length + b.comments.length * 3 + b.shares * 5 + b.bookmarks.length * 2;
        return scoreB - scoreA;
      });
    } else if (sort === "discussed") {
      // Sort by discussion comments length
      filtered.sort((a, b) => b.comments.length - a.comments.length);
    } else if (sort === "severity") {
      filtered.sort((a, b) => b.severity - a.severity);
    } else {
      // Default: Code date order newest
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return NextResponse.json({ success: true, reports: filtered });

  } catch (error: any) {
    console.error("GET reports API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/reports - Create a new anonymous environmental report
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const {
      userId,
      image,
      description,
      category,
      country,
      city,
      address,
      latitude,
      longitude,
      severity,
      aiVerified,
      aiDetails
    } = payload;

    // Direct input validation
    if (!image || !description || !category || !country || !city || !address) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const db = getDb();
    
    // Default to the premium personal profile user-reporter-1 (Muthoni) or search by userId
    const currentUserId = userId || "user-reporter-1";
    const user = db.users.find(u => u.id === currentUserId) || db.users[1];

    const reportId = "report-" + Math.random().toString(36).substring(2, 11);

    const newReport: Report = {
      id: reportId,
      userId: user.id,
      anonymousName: user.anonymousName,
      image,
      description,
      category,
      country,
      city,
      address,
      latitude: Number(latitude) || -1.2921,
      longitude: Number(longitude) || 36.8219,
      date: new Date().toISOString().split("T")[0],
      severity: Number(severity) || 5,
      aiVerified: !!aiVerified,
      aiDetails: aiDetails ? {
        severity: Number(aiDetails.severity) || Number(severity) || 5,
        suggestedAction: aiDetails.suggestedAction || "Observe and report changes.",
        impact: aiDetails.impact || "Undetermined local ecological degradation.",
        authority: aiDetails.authority || "NEMA & County Sanitation boards.",
        confidence: Number(aiDetails.confidence) || 85
      } : undefined,
      likes: [],
      bookmarks: [],
      comments: [],
      shares: 0,
      status: "Pending",
      authority: aiDetails?.authority || "County Government",
      timeline: [
        {
          status: "Pending",
          notes: "Anonymous pollution alert submitted successfully. Coordinates geolocated and mapped.",
          date: new Date().toISOString()
        }
      ],
      flagged: false,
      createdAt: new Date().toISOString()
    };

    // If AI analyzed, push timeline event
    if (newReport.aiVerified && newReport.aiDetails) {
      newReport.timeline.push({
        status: "Pending",
        notes: `EcoWatch AI Verified: Severity evaluated at ${newReport.aiDetails.severity}/10. Escalation recommended to: ${newReport.aiDetails.authority}`,
        date: new Date().toISOString()
      });
    }

    db.reports.push(newReport);

    // Check if the category belongs to positive environmental conservation
    const conservationCategories = [
      "Tree Planting & Reforestation", 
      "Soil & Greenery Conservation", 
      "Cleanup & Waste Sorting", 
      "Water Management & Conservation", 
      "Community Composting & Organic Recycling"
    ];
    const isConservation = conservationCategories.includes(category);
    const pointsAwarded = isConservation ? 25 : 10;

    // Award points
    updatePointsForUser(user.id, pointsAwarded, db);

    // Create system notification for submission
    db.notifications.push({
      id: "notif-" + Math.random().toString(36).substring(2, 11),
      userId: user.id,
      title: isConservation ? "Conservation Action Registered 🌱" : "Pollution Alert Registered 🎯",
      body: isConservation 
        ? `Your anonymous active conservation log of "${category}" in ${city} has been added to the feed. You earned a direct +25 points for restoring our environment!`
        : `Your anonymous report of "${category}" in ${city} has been added to the public feed. You received 10 points!`,
      type: "status",
      read: false,
      createdAt: new Date().toISOString()
    });

    // If AI verification was compiled, alert user
    if (newReport.aiVerified) {
      db.notifications.push({
        id: "notif-" + Math.random().toString(36).substring(2, 11),
        userId: user.id,
        title: isConservation ? "AI Eco-Impact Analysis ⚡" : "AI Hazard Analysis Complete ⚡",
        body: isConservation
          ? `EcoWatch AI verified your action! Awarded an Eco-Restoration Score of ${newReport.aiDetails?.severity}/10 for excellent active biosphere stewardship.`
          : `EcoWatch AI processed your image! Confirmed ${category} with a severity of ${newReport.aiDetails?.severity}/10.`,
        type: "ai",
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    saveDb(db);

    return NextResponse.json({ success: true, report: newReport });

  } catch (error: any) {
    console.error("POST reports API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
