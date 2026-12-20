"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { IconDownload, IconSpinner, IconClose, IconCheck } from "./AppleIcons";
import { EMAIL_REGEX, MOBILE_REGEX, downloadCurriculum, submitLead } from "./submitLead";
import ContinueOnWhatsApp from "@/components/shared/ContinueOnWhatsApp";

const EASE_SNAPPY = [0.23, 1, 0.32, 1] as const;
const INPUT_BASE =
  "w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white text-text-primary placeholder:text-text-muted transition-[border-color,box-shadow] duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-primary/20";

export default function CurriculumDownload({ buttonClassName }: { buttonClassName?: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    // Reset a beat after the close animation would run, so a re-open
    // never flashes the previous submission's success state.
    setTimeout(() => {
      setIsSubmitted(false);
      setForm({ name: "", phone: "", email: "" });
      setErrors({});
      setServerError("");
    }, 200);
  }, []);

  // Escape closes the modal. Bound on the document rather than the dialog
  // itself: nothing moves focus into the overlay when it opens, so a
  // handler on the panel would only fire once the user had already clicked
  // inside it — which is exactly when they least need the shortcut.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // Focus management and scroll lock.
  //
  // Without this the dialog opened with focus still on the trigger behind it:
  // a keyboard user tabbed through the whole page before reaching the form,
  // and a screen reader was never told a dialog had appeared. On close, focus
  // returns to the button that opened it rather than resetting to the top of
  // the document.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    // Captured now rather than read in cleanup: by then the ref may already
    // point elsewhere, and the whole point is to return focus to the button
    // that was clicked to open this.
    const trigger = triggerRef.current;
    const focusable = () =>
      [...panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )].filter((el) => el.offsetParent !== null);

    focusable()[0]?.focus();

    // Tab must cycle inside the dialog — otherwise focus walks out into the
    // page behind, which is still fully rendered.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    panel.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      panel.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      (trigger ?? previouslyFocused)?.focus?.();
    };
  }, [open]);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name";
    if (!MOBILE_REGEX.test(form.phone.trim())) next.phone = "Enter a valid 10-digit mobile number";
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = "Enter a valid email address";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError("");

    const result = await submitLead({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      courseInterested: "Data Analytics",
      message: "Requested curriculum PDF download",
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setServerError(result.error || "Something went wrong. Please try again.");
      return;
    }

    downloadCurriculum();
    setIsSubmitted(true);
  };

  const reduceMotion = useReducedMotion();
  const sheetOffset = reduceMotion ? 0 : 24;

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen(true)}
        className={
          buttonClassName ||
          "inline-flex items-center gap-2 px-7 py-3.5 rounded-full glass text-white font-semibold hover:bg-white/15 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-snappy"
        }
      >
        <IconDownload className="w-4 h-4" /> Download Curriculum
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
            onClick={close}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="curriculum-modal-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: sheetOffset, scale: reduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: sheetOffset, scale: reduceMotion ? 1 : 0.98 }}
              transition={{ duration: 0.25, ease: EASE_SNAPPY }}
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92svh] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h3 id="curriculum-modal-title" className="font-bold text-text-primary">
                  {isSubmitted ? "You're all set" : "Get the Curriculum PDF"}
                </h3>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="p-1.5 rounded-lg hover:bg-gray-100 active:scale-90 transition-transform duration-150 ease-snappy"
                >
                  <IconClose className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              {isSubmitted ? (
                <div className="px-6 py-8 text-center">
                  <IconCheck className="w-12 h-12 mx-auto mb-4 text-success" />
                  <p className="text-text-secondary text-sm mb-1">Your download should start automatically.</p>
                  <p className="text-text-muted text-xs mb-5">
                    Didn&apos;t get it?{" "}
                    <button
                      type="button"
                      onClick={downloadCurriculum}
                      className="text-primary font-semibold underline"
                    >
                      Click here
                    </button>
                  </p>
                  <ContinueOnWhatsApp
                    name={form.name}
                    course="the Data Analytics course"
                    action="downloaded the curriculum"
                    className="mb-4"
                  />
                  <button
                    type="button"
                    onClick={close}
                    className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium text-text-secondary hover:bg-gray-50 active:scale-[0.97] transition-transform duration-150 ease-snappy"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-3.5" noValidate>
                  <p className="text-sm text-text-secondary -mt-1 mb-1">
                    Enter your details and we&apos;ll send the full module breakdown straight to your download.
                  </p>

                  {serverError && (
                    <div
                      role="alert"
                      className="px-3 py-2.5 rounded-lg bg-destructive-light text-destructive text-xs"
                    >
                      {serverError}
                    </div>
                  )}

                  <div>
                    <input
                      type="text"
                      autoComplete="name"
                      placeholder="Full name *"
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "curriculum-name-error" : undefined}
                      className={`${INPUT_BASE} ${errors.name ? "border-destructive" : "border-border focus:border-primary"}`}
                    />
                    {errors.name && (
                      <p id="curriculum-name-error" role="alert" className="mt-1 text-xs text-destructive">
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="tel"
                      autoComplete="tel-national"
                      inputMode="numeric"
                      placeholder="Mobile number *"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "curriculum-phone-error" : undefined}
                      className={`${INPUT_BASE} ${errors.phone ? "border-destructive" : "border-border focus:border-primary"}`}
                    />
                    {errors.phone && (
                      <p id="curriculum-phone-error" role="alert" className="mt-1 text-xs text-destructive">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="email"
                      autoComplete="email"
                      placeholder="Email *"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "curriculum-email-error" : undefined}
                      className={`${INPUT_BASE} ${errors.email ? "border-destructive" : "border-border focus:border-primary"}`}
                    />
                    {errors.email && (
                      <p id="curriculum-email-error" role="alert" className="mt-1 text-xs text-destructive">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full gradient-accent text-white font-bold shadow-lg hover:shadow-glow-accent active:scale-[0.97] transition-[transform,box-shadow] duration-150 ease-snappy disabled:opacity-60 disabled:active:scale-100"
                  >
                    {isSubmitting && <IconSpinner className="w-4 h-4 animate-spin" />}
                    {isSubmitting ? "Submitting..." : "Download Curriculum"}
                  </button>
                  <p className="text-[11px] text-text-muted text-center">Your details are kept private.</p>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
