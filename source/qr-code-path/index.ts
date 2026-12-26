import type { QrCodeMatrix } from "@sharadox/qr-code-web-library/qr-code-matrix/type";
import type { QrCodeDrawing } from "@sharadox/qr-code-web-library/qr-code-path/type";

/**
 * Draws a QR code's dark modules as one SVG path of unit squares, inside a quiet border (4 modules by default, as the
 * standard asks), for an `<svg viewBox="0 0 size size">` or a PDF's `<Path>`.
 *
 * @example
 * const { size, path } = drawQrCodePath(createQrCodeMatrix("https://example.com"));
 */
export function drawQrCodePath({ size, modules }: QrCodeMatrix, border = 4): QrCodeDrawing {
  let path = "";
  modules.forEach((dark, index) => {
    if (dark) path += `M${(index % size) + border} ${Math.floor(index / size) + border}h1v1h-1z`;
  });
  return { size: size + border * 2, path };
}
