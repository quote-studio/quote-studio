import type { DeviceMode, UploadedImageState } from "@/types/quote";

export interface LoadedUploadedImage extends UploadedImageState {
  centerLuminance: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image file."));
    img.src = src;
  });
}

function estimateCenterLuminance(img: HTMLImageElement): number {
  try {
    const sampleSize = 32;
    const canvas = document.createElement("canvas");
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0.25;

    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const start = 8;
    const span = 16;
    const { data } = ctx.getImageData(start, start, span, span);

    let totalLum = 0;
    const pixelCount = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      totalLum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return pixelCount > 0 ? totalLum / pixelCount : 0.25;
  } catch {
    return 0.25;
  }
}

export async function readUploadedImageFile(
  file: File
): Promise<LoadedUploadedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a valid image file (PNG, JPG, WebP, or SVG).");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(dataUrl);
  const width = img.naturalWidth || 1920;
  const height = img.naturalHeight || 1080;
  const detectedOrientation: DeviceMode = width >= height ? "desktop" : "mobile";
  const centerLuminance = estimateCenterLuminance(img);

  return {
    dataUrl,
    width,
    height,
    fileName: file.name,
    detectedOrientation,
    centerLuminance,
  };
}
