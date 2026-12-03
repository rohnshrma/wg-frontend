"use client";

import { useEffect, useState } from "react";
import { fetchWhatsAppUnread } from "@/lib/whatsapp";

const POLL_INTERVAL_MS = 30000;

/** Unread WhatsApp messages across the user's chats (admin: all; counsellor: own). */
export function useWhatsAppUnread(): number {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const data = await fetchWhatsAppUnread();
        if (isMounted) setTotal(data.total);
      } catch {
        /* non-critical: the badge just won't update this cycle */
      }
    };
    load();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_INTERVAL_MS);
    // Refresh at once when the chat view marks something read.
    window.addEventListener("whatsapp:read", load);
    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("whatsapp:read", load);
    };
  }, []);

  return total;
}
