const MB = 1024 * 1024;
const MAX_EDGE = 2048;

/** What the file picker offers; the backend makes the real decision. */
export const ATTACHMENT_ACCEPT = "image/*,video/mp4,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";

export const formatFileSize = (bytes: number): string =>
  bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * WhatsApp takes JPG/PNG photos up to 5 MB. Phone photos are often bigger,
 * or HEIC/WebP, so those are redrawn as a smaller JPG before upload.
 * Throws a readable message if the file can't be sent.
 */
export const prepareAttachment = async (file: File): Promise<File> => {
  if (!file.type.startsWith("image/")) {
    if (file.size > 10 * MB) throw new Error("Too large: the limit is 10 MB.");
    return file;
  }
  const native = file.type === "image/jpeg" || file.type === "image/png";
  if (native && file.size <= 1.5 * MB) return file;

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("This photo format can't be opened here. Save it as JPG and try again."));
      img.src = url;
    });
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not prepare this photo.");
    ctx.fillStyle = "#fff"; // transparent PNG/WebP areas would turn black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("Could not prepare this photo.");
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
};
