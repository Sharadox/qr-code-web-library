/** Reads QR codes from a playing video, one frame at a time. */
export interface QrCodeReader {
  /** The browser's `BarcodeDetector`, or `jsQR` on the frame's pixels where there is none. */
  method: "barcode-detector" | "js-qr";
  /** The text of a QR code in the video's current frame, if any. */
  read: (video: HTMLVideoElement) => Promise<string | undefined>;
}
