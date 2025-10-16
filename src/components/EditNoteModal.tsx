"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Plus, Save, Trash2 } from "lucide-react";

interface Field {
  key: string;
  value: string;
  type: "text" | "textarea" | "number" | "date" | "boolean";
}

interface EditNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: any;
  onSave: (
    noteId: string,
    updatedFields: Record<string, unknown>
  ) => Promise<void>;
}

export const EditNoteModal = ({
  isOpen,
  onClose,
  note,
  onSave,
}: EditNoteModalProps) => {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize fields from note data
  useEffect(() => {
    if (note && isOpen) {
      const initialFields: Field[] = [];

      Object.entries(note).forEach(([key, value]) => {
        // Skip _id and Date fields
        if (key === "_id" || key === "Date") return;

        // Determine field type based on value
        let type: Field["type"] = "text";
        if (typeof value === "number") {
          type = "number";
        } else if (typeof value === "boolean") {
          type = "boolean";
        } else if (typeof value === "string" && value.includes("\n")) {
          type = "textarea";
        }

        initialFields.push({
          key,
          value: String(value),
          type,
        });
      });

      setFields(initialFields);
      setError(null);
    }
  }, [note, isOpen]);

  const handleFieldChange = (index: number, field: Partial<Field>) => {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...field } : f))
    );
  };

  const handleAddField = () => {
    setFields((prev) => [...prev, { key: "", value: "", type: "text" }]);
  };

  const handleRemoveField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteField = (index: number) => {
    const field = fields[index];
    if (
      field &&
      window.confirm(
        `Are you sure you want to delete the field "${field.key}"?`
      )
    ) {
      handleRemoveField(index);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate fields
      const invalidFields = fields.filter((f) => !f.key.trim());
      if (invalidFields.length > 0) {
        setError("All fields must have a name");
        return;
      }

      // Check for duplicate field names
      const fieldNames = fields.map((f) => f.key.toLowerCase());
      const uniqueFieldNames = new Set(fieldNames);
      if (fieldNames.length !== uniqueFieldNames.size) {
        setError("Field names must be unique");
        return;
      }

      // Convert fields to object
      const updatedFields: Record<string, unknown> = {};
      fields.forEach((field) => {
        let value: unknown = field.value;

        // Convert value based on type
        switch (field.type) {
          case "number":
            value = field.value ? Number(field.value) : 0;
            break;
          case "boolean":
            value = field.value === "true";
            break;
          case "date":
            // Keep as string for consistency with existing data
            value = field.value;
            break;
          default:
            value = field.value;
        }

        updatedFields[field.key] = value;
      });

      await onSave(note._id, updatedFields);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !note) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-semibold">Edit Note</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div
                key={index}
                className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">
                        Field Name
                      </label>
                      <input
                        type="text"
                        value={field.key}
                        onChange={(e) =>
                          handleFieldChange(index, { key: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        placeholder="Enter field name"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">
                        Type
                      </label>
                      <select
                        value={field.type}
                        onChange={(e) =>
                          handleFieldChange(index, {
                            type: e.target.value as Field["type"],
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        <option value="text">Text</option>
                        <option value="textarea">Textarea</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="boolean">Boolean</option>
                      </select>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteField(index)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete field"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">
                    Value
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      value={field.value}
                      onChange={(e) =>
                        handleFieldChange(index, { value: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 min-h-[100px] resize-y"
                      placeholder="Enter field value"
                    />
                  ) : field.type === "boolean" ? (
                    <select
                      value={field.value}
                      onChange={(e) =>
                        handleFieldChange(index, { value: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option value="true">True</option>
                      <option value="false">False</option>
                    </select>
                  ) : (
                    <input
                      type={
                        field.type === "number"
                          ? "number"
                          : field.type === "date"
                          ? "datetime-local"
                          : "text"
                      }
                      value={field.value}
                      onChange={(e) =>
                        handleFieldChange(index, { value: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      placeholder="Enter field value"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={handleAddField} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add New Field
          </Button>
        </CardContent>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200 dark:border-slate-700">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </Card>
    </div>
  );
};
