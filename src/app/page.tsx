"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EditNoteModal } from "@/components/EditNoteModal";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Plus,
  Calendar,
  FileText,
  Grid,
  List,
  Edit,
  Trash2,
} from "lucide-react";

interface IntradayNote {
  _id: string | { $oid: string };
  [key: string]: unknown; // Allow any additional fields
}

export default function Home() {
  const [notes, setNotes] = useState<IntradayNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [editingNote, setEditingNote] = useState<IntradayNote | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingNote, setDeletingNote] = useState<IntradayNote | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Helper function to get ID string
  const getIdString = (id: string | { $oid: string }): string => {
    return typeof id === "string" ? id : id.$oid;
  };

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

  const handleEditNote = (note: IntradayNote) => {
    setEditingNote(note);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = async (
    noteId: string,
    updatedFields: Record<string, unknown>
  ) => {
    try {
      const response = await fetch("/api/notes", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          noteId,
          updatedFields,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Refresh the notes list to show updated data
        await fetchNotes();
      } else {
        throw new Error(result.error || "Failed to update note");
      }
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteNote = (note: IntradayNote) => {
    setDeletingNote(note);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingNote(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingNote) return;

    try {
      setDeleteLoading(true);
      const noteId = getIdString(deletingNote._id);

      const response = await fetch(`/api/notes?noteId=${noteId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        // Refresh the notes list to show updated data
        await fetchNotes();
        handleCloseDeleteDialog();
      } else {
        throw new Error(result.error || "Failed to delete note");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete note");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Filter notes based on search term
  const filteredNotes = notes.filter((note) => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return Object.entries(note).some(([key, value]) => {
      if (key === "_id") return false;
      const stringValue =
        typeof value === "string" ? value : JSON.stringify(value);
      return stringValue.toLowerCase().includes(searchLower);
    });
  });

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Journal Notes
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Your personal space for thoughts, ideas, and memories
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "list" : "grid")
                }
                className="hidden sm:flex"
              >
                {viewMode === "grid" ? (
                  <List className="w-4 h-4" />
                ) : (
                  <Grid className="w-4 h-4" />
                )}
              </Button>
              <Button onClick={fetchNotes} disabled={loading} size="sm">
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </div>

          {/* Search and Stats */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search your notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
              />
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>{filteredNotes.length} notes</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>All time</span>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-800">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                    Connection Error
                  </h3>
                  <p className="text-red-700 dark:text-red-300 text-sm mb-3">
                    {error}
                  </p>
                  <div className="text-xs text-red-600 dark:text-red-400">
                    <p className="font-medium mb-1">Common solutions:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Check your DATABASE_URL in .env file</li>
                      <li>Verify MongoDB Atlas cluster is running</li>
                      <li>Ensure network access is configured in Atlas</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">
              Loading your notes...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && notes.length === 0 && (
          <Card className="text-center py-16">
            <CardContent>
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                No notes yet
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Start writing your first journal entry
              </p>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add New Note
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Notes Grid/List */}
        {!loading && filteredNotes.length > 0 && (
          <div
            className={`${
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }`}
          >
            {filteredNotes.map((note, index) => (
              <Card
                key={getIdString(note._id) || index}
                className={`group hover:shadow-lg transition-all duration-300 border-0 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm ${
                  viewMode === "grid"
                    ? "hover:scale-[1.02] hover:shadow-xl"
                    : "hover:shadow-md"
                }`}
              >
                <CardContent className="p-6">
                  {/* Note Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      {note.Date && typeof note.Date === "string" ? (
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-3">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(note.Date as string)}</span>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditNote(note)}
                        className="h-8 w-8 p-0 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        title="Edit note"
                      >
                        <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNote(note)}
                        className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Delete note"
                      >
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </Button>
                      <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full">
                        #{getIdString(note._id).slice(-6)}
                      </span>
                    </div>
                  </div>

                  {/* Note Content */}
                  <div className="space-y-4">
                    {Object.entries(note).map(([key, value], fieldIndex) => {
                      // Skip _id and Date as they're handled separately
                      if (key === "_id" || key === "Date") return null;

                      return (
                        <div
                          key={`${
                            getIdString(note._id) || index
                          }-${key}-${fieldIndex}`}
                          className="group/field"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-lg flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase">
                                {key.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                                {key}
                              </h4>
                              <div className="text-slate-900 dark:text-slate-100">
                                {typeof value === "string" &&
                                value.includes("\n") ? (
                                  <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                                    {value}
                                  </pre>
                                ) : typeof value === "object" ? (
                                  <pre className="text-xs bg-slate-50 dark:bg-slate-800 p-3 rounded-lg overflow-x-auto">
                                    {JSON.stringify(value, null, 2)}
                                  </pre>
                                ) : (
                                  <p className="text-sm leading-relaxed">
                                    {String(value)}
                                  </p>
                                )}
                              </div>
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

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-medium">{notes.length}</span> total notes •
              <span className="ml-1">MongoDB with Prisma</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Note
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchNotes}
                disabled={loading}
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Note Modal */}
      <EditNoteModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        note={editingNote}
        onSave={handleSaveNote}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Note"
        message={`Are you sure you want to delete this note? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={deleteLoading}
      />
    </div>
  );
}
