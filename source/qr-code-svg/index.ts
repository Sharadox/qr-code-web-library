import { createQrCodeMatrix } from "@sharadox/qr-code-web-library/qr-code-matrix";
import { drawQrCodePath } from "@sharadox/qr-code-web-library/qr-code-path";
import type { QrCodeSvgOptions } from "@sharadox/qr-code-web-library/qr-code-svg/type";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A QR code as a standalone SVG document: a light square and the dark modules as one path, for emails, files and
 * anything that isn't React.
 *
 * @example
 * writeQrCodeSvg("https://example.com/pay/123", { label: "Pay With Your Phone", size: 160 });
 */
export function writeQrCodeSvg(
  text: string,
  { label, border = 4, size, dark = "#000000", light = "#ffffff", ...options }: QrCodeSvgOptions = {},
): string {
  const drawing = drawQrCodePath(createQrCodeMatrix(text, options), border);
  const attributes = [
    'xmlns="http://www.w3.org/2000/svg"',
    `viewBox="0 0 ${drawing.size} ${drawing.size}"`,
    size ? `width="${size}" height="${size}"` : "",
    label ? `role="img" aria-label="${escape(label)}"` : "",
    'shape-rendering="crispEdges"',
  ].filter(Boolean);
  return `<svg ${attributes.join(" ")}><rect width="${drawing.size}" height="${drawing.size}" fill="${escape(light)}"/><path d="${drawing.path}" fill="${escape(dark)}"/></svg>`;
}
