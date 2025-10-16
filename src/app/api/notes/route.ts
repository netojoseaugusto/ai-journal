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

export async function PUT(request: Request) {
  try {
    const { noteId, updatedFields } = await request.json();

    if (!noteId) {
      return NextResponse.json(
        { success: false, error: "Note ID is required" },
        { status: 400 }
      );
    }

    // Use raw MongoDB query to update the note with dynamic fields
    const result = await db.$runCommandRaw({
      update: "intraday_notes",
      updates: [
        {
          q: { _id: { $oid: noteId } },
          u: { $set: updatedFields },
          upsert: false,
        },
      ],
    });

    if (result.nModified === 0) {
      return NextResponse.json(
        { success: false, error: "Note not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Note updated successfully",
    });
  } catch (error) {
    console.error("Error updating note:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update note" },
      { status: 500 }
    );
  }
}
