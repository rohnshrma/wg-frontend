"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

// "2027-01-15" for a date input, in the browser's own time zone so it matches
// what formatDate shows (a date saved late in the evening UTC is already the
// next day in India).
export const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/**
 * A date with a pencil button; editing shows a date picker with save and
 * cancel. `onSave` gets the picked "YYYY-MM-DD" and should throw on failure,
 * so the editor stays open; the caller shows the error message.
 */
export default function EditableDate({
  value,
  name,
  onSave,
  prefix,
  textClassName = "text-sm font-semibold text-text-primary",
}: {
  value?: string | Date | null;
  /** What the date is, for screen readers: "joining date", "due date for installment 2". */
  name: string;
  onSave: (date: string) => Promise<void>;
  prefix?: string;
  textClassName?: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [input, setInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const start = () => {
    setInput(toDateInputValue(value));
    setIsEditing(true);
  };

  const save = async () => {
    if (!input) return;
    if (input === toDateInputValue(value)) {
      setIsEditing(false);
      return;
    }
    setIsSaving(true);
    try {
      await onSave(input);
      setIsEditing(false);
    } catch {
      // The caller has shown the error; stay open so the date can be fixed.
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className={textClassName}>
          {prefix}
          {value ? formatDate(String(value)) : "-"}
        </span>
        <button
          type="button"
          onClick={start}
          aria-label={`Change ${name}`}
          className="p-1 rounded-md text-text-muted hover:text-primary hover:bg-primary-50"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <input
        type="date"
        autoFocus
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            save();
          }
          if (e.key === "Escape") setIsEditing(false);
        }}
        disabled={isSaving}
        aria-label={name}
        className="px-2 py-1 rounded-md border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      />
      <button
        type="button"
        onClick={save}
        disabled={isSaving || !input}
        aria-label={`Save ${name}`}
        className="p-1.5 rounded-md bg-success text-white shrink-0 disabled:opacity-50"
      >
        <Check className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setIsEditing(false)}
        disabled={isSaving}
        aria-label={`Cancel changing ${name}`}
        className="p-1.5 rounded-md border border-border text-text-secondary shrink-0 disabled:opacity-50"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </span>
  );
}
