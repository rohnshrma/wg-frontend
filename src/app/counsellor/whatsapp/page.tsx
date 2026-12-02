"use client";

import { Suspense } from "react";
import WhatsAppChatView from "@/components/crm/WhatsAppChatView";

// useSearchParams (the open chat's ?id=) needs a Suspense boundary in a
// production build.
export default function CounsellorWhatsAppPage() {
  return (
    <Suspense fallback={null}>
      <WhatsAppChatView />
    </Suspense>
  );
}
