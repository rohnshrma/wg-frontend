"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, ListChecks } from "lucide-react";
import api from "@/lib/api";

type ChecklistTopic = { key: string; title: string; done: boolean };
type ChecklistModule = {
  title: string;
  topics: ChecklistTopic[];
  completed: number;
  total: number;
};
type Checklist = {
  courseTitle: string | null;
  modules: ChecklistModule[];
  completed: number;
  total: number;
};

// Recount after a local (optimistic) change so the bars move straight away.
function recount(list: Checklist): Checklist {
  const modules = list.modules.map((m) => ({
    ...m,
    completed: m.topics.filter((t) => t.done).length,
  }));
  return {
    ...list,
    modules,
    completed: modules.reduce((n, m) => n + m.completed, 0),
  };
}

const percent = (done: number, total: number) =>
  total ? Math.round((done / total) * 100) : 0;

/**
 * The course curriculum as a checklist. The admin marks subtopics done for a
 * student (pass `studentId`; Admin > Students > a student). Without it, the
 * signed-in student sees their own progress, read-only (`/students/me/checklist`).
 */
export default function TopicChecklist({ studentId }: { studentId?: string }) {
  const readOnly = !studentId;
  const endpoint = studentId
    ? `/students/${studentId}/checklist`
    : "/students/me/checklist";

  const [list, setList] = useState<Checklist | null>(null);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .get(endpoint)
      .then((res) => {
        const data: Checklist = res.data.data;
        setList(data);
        // Open the first topic that still has something left to do.
        const next = data.modules.findIndex((m) => m.completed < m.total);
        setOpen(new Set([next === -1 ? 0 : next]));
      })
      .catch((err) =>
        setError(
          err.response?.data?.message || "Could not load the topic list.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, [endpoint]);

  const toggleOpen = (i: number) =>
    setOpen((cur) => {
      const nextOpen = new Set(cur);
      if (nextOpen.has(i)) nextOpen.delete(i);
      else nextOpen.add(i);
      return nextOpen;
    });

  const setDone = async (key: string, done: boolean) => {
    if (!list || !studentId) return;
    const before = list;
    setError("");
    setList(
      recount({
        ...list,
        modules: list.modules.map((m) => ({
          ...m,
          topics: m.topics.map((t) => (t.key === key ? { ...t, done } : t)),
        })),
      }),
    );
    setSaving((cur) => new Set(cur).add(key));
    try {
      const res = await api.patch(`/students/${studentId}/checklist`, {
        key,
        done,
      });
      setList(res.data.data);
    } catch (err) {
      setList(before);
      const message = (err as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(
        message || "That didn't save. Check your connection and try again.",
      );
    } finally {
      setSaving((cur) => {
        const nextSaving = new Set(cur);
        nextSaving.delete(key);
        return nextSaving;
      });
    }
  };

  if (isLoading)
    return <p className="text-sm text-text-muted">Loading topics...</p>;

  if (!list || list.total === 0) {
    return (
      <div className="bg-white rounded-xl border border-border p-6 text-center text-text-muted">
        <ListChecks className="w-10 h-10 mx-auto mb-2 opacity-30" />
        {error ? (
          <p className="text-sm">{error}</p>
        ) : (
          <p className="text-sm">
            The topic list for this course hasn&apos;t been added yet.
          </p>
        )}
      </div>
    );
  }

  const overall = percent(list.completed, list.total);

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <div className="flex items-end justify-between gap-4 mb-3">
          <div>
            <h3 className="font-bold text-text-primary flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-primary" />{" "}
              {readOnly ? "Your progress" : "Topic progress"}
            </h3>
            <p className="text-sm text-text-muted mt-0.5">
              {readOnly
                ? "Your trainer ticks each topic off as you complete it."
                : "Tick a subtopic once the student has completed it. They see it on their dashboard."}
            </p>
          </div>
          <p className="text-right shrink-0">
            <span className="text-2xl font-extrabold text-text-primary tabular-nums">
              {overall}%
            </span>
            <span className="block text-xs text-text-muted tabular-nums">
              {list.completed} of {list.total} done
            </span>
          </p>
        </div>
        <div
          className="h-2 rounded-full bg-background overflow-hidden"
          role="progressbar"
          aria-valuenow={overall}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Topics completed"
        >
          <div
            className="h-full rounded-full gradient-primary transition-[width] duration-300 ease-out"
            style={{ width: `${overall}%` }}
          />
        </div>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      </div>

      <ul className="divide-y divide-border">
        {list.modules.map((m, i) => {
          const isOpen = open.has(i);
          const complete = m.total > 0 && m.completed === m.total;
          return (
            <li key={`${i}-${m.title}`}>
              <button
                type="button"
                onClick={() => toggleOpen(i)}
                aria-expanded={isOpen}
                className="w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-background/60 transition-colors"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    complete
                      ? "bg-success text-white"
                      : "bg-primary-50 text-primary"
                  }`}
                >
                  {complete ? <Check className="w-4 h-4" /> : i + 1}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-text-primary truncate">
                    {m.title}
                  </span>
                  <span className="block text-xs text-text-muted tabular-nums">
                    {m.completed}/{m.total} subtopics
                  </span>
                </span>
                <span
                  className="hidden sm:block w-24 h-1.5 rounded-full bg-background overflow-hidden"
                  aria-hidden
                >
                  <span
                    className="block h-full bg-primary rounded-full"
                    style={{ width: `${percent(m.completed, m.total)}%` }}
                  />
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <ul className="pb-3 px-6 sm:pl-16">
                  {m.topics.map((t) => (
                    <li key={t.key}>
                      {readOnly ? (
                        <div className="flex items-start gap-3 py-2">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              t.done
                                ? "bg-success text-white"
                                : "border border-border"
                            }`}
                            aria-hidden
                          >
                            {t.done && (
                              <Check className="w-3 h-3" strokeWidth={3} />
                            )}
                          </span>
                          <span
                            className={`text-sm ${t.done ? "text-text-muted" : "text-text-primary"}`}
                          >
                            {t.title}
                            <span className="sr-only">
                              {t.done ? " (completed)" : " (not completed yet)"}
                            </span>
                          </span>
                        </div>
                      ) : (
                        <label
                          className={`flex items-start gap-3 py-2 rounded-lg cursor-pointer ${
                            saving.has(t.key) ? "opacity-60" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={t.done}
                            disabled={saving.has(t.key)}
                            onChange={(e) => setDone(t.key, e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-border accent-[var(--color-primary)] shrink-0"
                          />
                          <span
                            className={`text-sm ${t.done ? "text-text-muted line-through decoration-text-muted/50" : "text-text-primary"}`}
                          >
                            {t.title}
                          </span>
                        </label>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
