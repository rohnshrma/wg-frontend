import api from "./api";

/**
 * Phone notifications (Web Push) for the WhatsApp desk. The service worker
 * (/sw.js) shows them; the backend sends one for every new WhatsApp message.
 */

export type PushState =
  | "unsupported" // this browser can't do push at all
  | "needs-install" // iPhone/iPad: only works once added to the Home screen
  | "blocked" // the user said "Block"; only browser settings can undo it
  | "off"
  | "on";

const isIOS = (): boolean =>
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

const isStandalone = (): boolean =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as any).standalone === true);

const supported = (): boolean =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** VAPID keys are base64url; the browser wants raw bytes. */
export const urlBase64ToUint8Array = (base64: string): Uint8Array => {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

const registration = () => navigator.serviceWorker.register("/sw.js", { scope: "/" });

export const getPushState = async (): Promise<PushState> => {
  if (!supported()) return isIOS() && !isStandalone() ? "needs-install" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub ? "on" : "off";
};

/** Must be called from a tap/click (browsers only show the prompt then). */
export const enablePush = async (): Promise<PushState> => {
  if (!supported()) return isIOS() && !isStandalone() ? "needs-install" : "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";

  const reg = await registration();
  await navigator.serviceWorker.ready;
  const { data } = await api.get("/push/public-key");
  const publicKey: string = data.data.publicKey;

  let sub = await reg.pushManager.getSubscription();
  // A subscription made with a different key can't receive our pushes.
  const current = sub?.options?.applicationServerKey;
  if (sub && current) {
    const want = urlBase64ToUint8Array(publicKey);
    const have = new Uint8Array(current);
    if (have.length !== want.length || have.some((b, i) => b !== want[i])) {
      await sub.unsubscribe();
      sub = null;
    }
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
    });
  }
  await api.post("/push/subscribe", sub.toJSON());
  return "on";
};

export const disablePush = async (): Promise<PushState> => {
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (sub) {
    await api.post("/push/unsubscribe", { endpoint: sub.endpoint }).catch(() => {});
    await sub.unsubscribe();
  }
  return "off";
};

export const sendTestPush = async (): Promise<number> => {
  const { data } = await api.post("/push/test");
  return data.data.sent as number;
};

/**
 * Keeps the server's copy fresh: browsers sometimes rotate a subscription,
 * and re-sending the current one each visit is cheap and idempotent.
 */
export const resyncPush = async (): Promise<void> => {
  if (!supported() || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (sub) await api.post("/push/subscribe", sub.toJSON()).catch(() => {});
};
