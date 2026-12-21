import jsQR from "jsqr";
import type { QrCodeReader } from "@sharadox/qr-code-web-library/qr-code-reader/type";

interface Detector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
interface DetectorClass {
  new (options: { formats: string[] }): Detector;
  getSupportedFormats: () => Promise<string[]>;
}

/**
 * A QR code reader for video frames: the browser's own `BarcodeDetector` where it knows QR codes (Chrome on Android,
 * Safari), else `jsQR` on the frame's pixels (Firefox, desktops), so every phone camera works.
 *
 * @example
 * const reader = await createQrCodeReader();
 * const text = await reader.read(video);
 */
export async function createQrCodeReader(): Promise<QrCodeReader> {
  const Detector = (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
  if (Detector && (await Detector.getSupportedFormats()).includes("qr_code")) {
    const detector = new Detector({ formats: ["qr_code"] });
    return {
      method: "barcode-detector",
      read: async (video) => (video.videoWidth ? (await detector.detect(video))[0]?.rawValue : undefined),
    };
  }
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  return {
    method: "js-qr",
    read: async (video) => {
      const { videoWidth: width, videoHeight: height } = video;
      if (!context || !width) return undefined;
      canvas.width = width;
      canvas.height = height;
      context.drawImage(video, 0, 0, width, height);
      const { data } = context.getImageData(0, 0, width, height);
      return jsQR(data, width, height, { inversionAttempts: "attemptBoth" })?.data;
    },
  };
}
