import { db } from "./index";

export const getAllIntradayNotes = async () => {
  try {
    // Use raw MongoDB query to get all fields dynamically
    const result = await db.$runCommandRaw({
      find: "intraday_notes",
      limit: 1000,
      sort: { Date: -1 },
    });
    return result.cursor.firstBatch || [];
  } catch (error) {
    console.error("Error fetching intraday notes:", error);
    return [];
  }
};

export const getIntradayNoteById = async (id: string) => {
  try {
    return await db.intradayNote.findUnique({
      where: { id },
    });
  } catch (error) {
    console.error("Error fetching intraday note:", error);
    return null;
  }
};

export const createIntradayNote = async (
  text: string,
  date: Date,
  additionalFields?: Record<string, unknown>
) => {
  try {
    return await db.intradayNote.create({
      data: {
        text,
        Date: date.toISOString(), // Convert Date to string format
        ...additionalFields, // Spread any additional fields
      },
    });
  } catch (error) {
    console.error("Error creating intraday note:", error);
    throw error;
  }
};

export const updateIntradayNote = async (
  id: string,
  text: string,
  date: Date,
  additionalFields?: Record<string, unknown>
) => {
  try {
    return await db.intradayNote.update({
      where: { id },
      data: {
        text,
        Date: date.toISOString(), // Convert Date to string format
        ...additionalFields, // Spread any additional fields
      },
    });
  } catch (error) {
    console.error("Error updating intraday note:", error);
    throw error;
  }
};

export const deleteIntradayNote = async (id: string) => {
  try {
    return await db.intradayNote.delete({
      where: { id },
    });
  } catch (error) {
    console.error("Error deleting intraday note:", error);
    throw error;
  }
};

export const getIntradayNotesByDate = async (date: Date) => {
  try {
    // Create start and end of day for date range query
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Convert to string format for comparison
    const startDateStr = startOfDay.toISOString();
    const endDateStr = endOfDay.toISOString();

    return await db.intradayNote.findMany({
      where: {
        Date: {
          gte: startDateStr,
          lte: endDateStr,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching intraday notes by date:", error);
    return [];
  }
};
