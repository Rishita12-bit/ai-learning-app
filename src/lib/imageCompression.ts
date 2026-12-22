export interface CompressedImageResult {
  mimeType: string;
  base64: string;
  previewUrl: string;
  originalKb: number;
  compressedKb: number;
}

/**
 * Compresses phone camera textbook photos on-device before upload.
 * Keeps uploads fast on Indian mobile networks and reduces Vision token costs.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1400,
  quality = 0.8
): Promise<CompressedImageResult> {
  const originalKb = Math.max(1, Math.round(file.size / 1024));

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image format."));
    image.src = dataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.round(img.width * scale);
  const targetHeight = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas is unavailable in this browser.");
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
  const base64Bytes = Math.round((compressedDataUrl.length * 3) / 4);
  const compressedKb = Math.max(1, Math.round(base64Bytes / 1024));

  return {
    mimeType: "image/jpeg",
    base64: compressedDataUrl,
    previewUrl: compressedDataUrl,
    originalKb,
    compressedKb,
  };
}
