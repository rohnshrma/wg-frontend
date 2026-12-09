"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";
import {
  disablePush,
  enablePush,
  getPushState,
  resyncPush,
  sendTestPush,
  type PushState,
} from "@/lib/push";

/** Adds the desk's app manifest, so "Add to Home screen" installs the desk (needed for iPhone push). */
const useDeskManifest = () => {
  useEffect(() => {
    if (document.querySelector('link[rel="manifest"]')) return;
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "/crm.webmanifest";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
};

const errorText = (error: unknown) =>
  (error as any)?.response?.data?.message ||
  (error as Error)?.message ||
  "Something went wrong";

export default function PushNotificationsToggle() {
  useDeskManifest();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const toast = {
    success: (text: string) => setNote({ ok: true, text }),
    error: (text: string) => setNote({ ok: false, text }),
  };

  useEffect(() => {
    getPushState()
      .then(setState)
      .catch(() => setState("unsupported"));
    resyncPush();
  }, []);

  const run = async (action: () => Promise<PushState>, ok?: string) => {
    setBusy(true);
    setNote(null);
    try {
      const next = await action();
      setState(next);
      if (next === "on" && ok) toast.success(ok);
      if (next === "blocked")
        toast.error(
          "Notifications are blocked. Allow them for webigeeks.com in your browser settings.",
        );
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    setNote(null);
    try {
      const sent = await sendTestPush();
      if (sent) toast.success("Test sent. It should pop up in a few seconds.");
      else
        toast.error(
          "No device got it. Tap Turn off, then turn notifications on again.",
        );
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  if (state === null || state === "unsupported") return null;

  const pill =
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors disabled:opacity-60";

  if (state === "needs-install") {
    return (
      <p className="text-[11px] text-text-muted flex items-start gap-1.5">
        <Bell className="w-3.5 h-3.5 shrink-0 mt-px" />
        For message alerts on iPhone: tap Share, then &quot;Add to Home
        Screen&quot;, open the desk from there and turn on notifications.
      </p>
    );
  }

  if (state === "blocked") {
    return (
      <p className="text-[11px] text-amber-700 flex items-start gap-1.5">
        <BellOff className="w-3.5 h-3.5 shrink-0 mt-px" />
        Notifications are blocked for this site. Allow them in your
        browser&apos;s site settings, then reload.
      </p>
    );
  }

  const noteLine = note && (
    <p
      role="status"
      className={`text-[11px] mt-1 ${note.ok ? "text-emerald-700" : "text-red-600"}`}
    >
      {note.text}
    </p>
  );

  if (state === "off") {
    return (
      <div>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              enablePush,
              "Notifications on. You'll get an alert for every new WhatsApp message.",
            )
          }
          className={`${pill} bg-[#25D366] text-white border-[#25D366] hover:bg-[#1ebe5b]`}
        >
          {busy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <BellRing className="w-3.5 h-3.5" />
          )}
          Get notified of new messages
        </button>
        {noteLine}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
          <BellRing className="w-3.5 h-3.5" /> Notifications on
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={test}
          className={`${pill} bg-white text-text-secondary border-border hover:bg-gray-50`}
        >
          Send a test
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(disablePush)}
          className={`${pill} bg-white text-text-secondary border-border hover:bg-gray-50`}
        >
          Turn off
        </button>
      </div>
      {noteLine}
    </div>
  );
}
