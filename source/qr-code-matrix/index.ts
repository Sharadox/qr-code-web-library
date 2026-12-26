import QRCode from "qrcode";
import type { QrCodeMatrix, QrCodeMatrixOptions } from "@sharadox/qr-code-web-library/qr-code-matrix/type";

/**
 * Encodes text as a QR code's square of modules, the smallest version that holds it, for drawing anywhere (SVG, a
 * canvas, a PDF).
 *
 * @example
 * const { size, modules } = createQrCodeMatrix("https://example.com/s/F-03");
 */
export function createQrCodeMatrix(text: string, { errorCorrection = "M" }: QrCodeMatrixOptions = {}): QrCodeMatrix {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: errorCorrection }).modules;
  return { size, modules: Array.from(data, Boolean) };
}
