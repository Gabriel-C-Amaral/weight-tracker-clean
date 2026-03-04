import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

function getKv() {
  return new Redis({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
  });
}

// GET /api/settings — returns { name, startWeight, targetWeight } or null
export async function GET() {
  try {
    const settings = await getKv().get("wt-settings");
    return NextResponse.json({ settings: settings ?? null });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ settings: null });
  }
}

// POST /api/settings — body: { name, startWeight, targetWeight }
export async function POST(req) {
  try {
    const { name, startWeight, targetWeight } = await req.json();

    if (!name || typeof startWeight !== "number" || typeof targetWeight !== "number") {
      return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
    }
    if (startWeight < 20 || startWeight > 500 || targetWeight < 20 || targetWeight > 500) {
      return NextResponse.json({ error: "Weight out of range" }, { status: 400 });
    }

    const settings = { name: name.trim(), startWeight, targetWeight };
    await getKv().set("wt-settings", settings);
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
