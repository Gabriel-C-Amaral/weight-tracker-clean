import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

function getKv() {
  return new Redis({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
  });
}

function parseDate(str) {
  const [d, m, y] = str.split("/").map(Number);
  return new Date(2000 + y, m - 1, d);
}

function sortByDate(arr) {
  return [...arr].sort((a, b) => parseDate(a.date) - parseDate(b.date));
}

// GET /api/weights — returns { entries: [...] }
export async function GET() {
  try {
    const entries = await getKv().get("wt-user") ?? [];
    return NextResponse.json({ entries });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ entries: [] });
  }
}

// POST /api/weights — body: { date: "DD/MM/YY", weight: number }
export async function POST(req) {
  try {
    const { date, weight } = await req.json();

    if (!date || typeof weight !== "number" || weight < 20 || weight > 500) {
      return NextResponse.json({ error: "Invalid date or weight" }, { status: 400 });
    }

    const current = await getKv().get("wt-user") ?? [];

    // Replace if date already exists, otherwise add
    const updated = sortByDate([
      ...current.filter((d) => d.date !== date),
      { date, weight },
    ]);

    await getKv().set("wt-user", updated);
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
