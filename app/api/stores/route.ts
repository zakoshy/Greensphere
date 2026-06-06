import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb, Store } from "@/lib/db";

// GET /api/stores - Fetch all registered environmental partner businesses
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country");
    const db = getDb();
    let stores = [...db.stores];

    if (country && country !== "All") {
      stores = stores.filter(s => s.country.toLowerCase() === country.toLowerCase());
    }

    return NextResponse.json({ success: true, stores });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/stores - Add a new local participating store (Admin-only or self-registration)
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const { name, country, address, latitude, longitude, voucherSupport, contact } = payload;

    if (!name || !country || !address) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const db = getDb();
    const storeId = "store-" + Math.random().toString(36).substring(2, 11);
    
    const newStore: Store = {
      id: storeId,
      name,
      country,
      address,
      latitude: Number(latitude) || 0,
      longitude: Number(longitude) || 0,
      voucherSupport: voucherSupport !== undefined ? !!voucherSupport : true,
      contact: contact || "None provided"
    };

    db.stores.push(newStore);
    saveDb(db);

    return NextResponse.json({ success: true, store: newStore });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
