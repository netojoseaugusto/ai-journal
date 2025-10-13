import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    // Use raw MongoDB query to get all fields dynamically
    const notes = await db.$runCommandRaw({
      find: "intraday_notes",
      limit: 1000, // Adjust limit as needed
      sort: { Date: -1 }, // Sort by date descending (newest first)
    });

    return NextResponse.json({
      success: true,
      data: notes.cursor.firstBatch || [],
    });
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch notes" },
      { status: 500 }
    );
  }
}
