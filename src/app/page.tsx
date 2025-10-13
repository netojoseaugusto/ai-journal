"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useEffect, useState } from "react";

interface IntradayNote {
  _id: string;
  [key: string]: unknown; // Allow any additional fields
}

export default function Home() {
  const [notes, setNotes] = useState<IntradayNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/notes");
      const result = await response.json();

      if (result.success) {
        setNotes(result.data);
        setError(null);
      } else {
        setError(result.error || "Failed to fetch notes");
      }
    } catch (err) {
      setError("Failed to connect to database");
      console.error("Error fetching notes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      // Handle different date formats from your existing data
      let date: Date;

      // Try parsing as ISO string first
      if (dateString.includes("T") || dateString.includes("Z")) {
        date = new Date(dateString);
      } else {
        // Handle format like "06-10-2025 02:12:23" (day-month-year)
        const parts = dateString.split(" ");
        if (parts.length === 2) {
          const [datePart, timePart] = parts;
          const [day, month, year] = datePart.split("-"); // day-month-year format
          const [hour, minute, second] = timePart.split(":");
          date = new Date(
            parseInt(year),
            parseInt(month) - 1, // month is 0-indexed in Date constructor
            parseInt(day),
            parseInt(hour),
            parseInt(minute),
            parseInt(second)
          );
        } else {
          date = new Date(dateString);
        }
      }

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString; // Return original string if parsing fails
    }
  };

  return (
    <main className="container mx-auto py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Your Intraday Notes Journal</CardTitle>
          <CardDescription>
            A modern journaling app built with Next.js, TypeScript, Shadcn UI,
            and Prisma ORM connected to MongoDB Atlas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Your Notes</h2>
            <Button onClick={fetchNotes} disabled={loading}>
              {loading ? "Loading..." : "Refresh"}
            </Button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">
                <strong>Error:</strong> {error}
              </p>
              <div className="mt-3 text-xs text-red-700">
                <p>
                  <strong>Common solutions:</strong>
                </p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Check your DATABASE_URL in .env file</li>
                  <li>Verify MongoDB Atlas cluster is running</li>
                  <li>Ensure network access is configured in Atlas</li>
                  <li>
                    Try using the full MongoDB Atlas connection string format
                  </li>
                </ul>
              </div>
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading your notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No notes found. Your collection is empty.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note, index) => (
                <Card
                  key={note._id?.$oid || note._id || index}
                  className="border-l-4 border-l-blue-500"
                >
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        {note.Date && (
                          <p className="text-sm text-muted-foreground mb-2">
                            📅 {formatDate(note.Date)}
                          </p>
                        )}
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        ID: {note._id?.$oid || note._id}
                      </span>
                    </div>

                    {/* Display all fields dynamically */}
                    <div className="space-y-3">
                      {Object.entries(note).map(([key, value], index) => {
                        // Skip _id as it's already displayed
                        if (key === "_id") return null;

                        // Skip Date as it's already displayed
                        if (key === "Date") return null;

                        return (
                          <div
                            key={`${
                              note._id?.$oid || note._id || index
                            }-${key}-${index}`}
                            className="border-b border-gray-100 pb-2 last:border-b-0"
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide min-w-0 flex-shrink-0">
                                {key}:
                              </span>
                              <div className="flex-1 min-w-0">
                                {typeof value === "string" &&
                                value.includes("\n") ? (
                                  <pre className="text-gray-900 whitespace-pre-wrap text-sm font-mono">
                                    {value}
                                  </pre>
                                ) : (
                                  <p className="text-gray-900 text-sm">
                                    {typeof value === "object"
                                      ? JSON.stringify(value, null, 2)
                                      : String(value)}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Collection:</strong> intraday_notes
              <br />
              <strong>Total Notes:</strong> {notes.length}
              <br />
              <strong>Database:</strong> MongoDB with Prisma ORM
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={fetchNotes} disabled={loading}>
              {loading ? "Loading..." : "Refresh Notes"}
            </Button>
            <Button variant="outline">Add New Note</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
