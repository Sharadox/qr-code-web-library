import type { QrCodeMatrixOptions } from "@sharadox/qr-code-web-library/qr-code-matrix/type";

export interface QrCodeSvgOptions extends QrCodeMatrixOptions {
  /** What it is, for screen readers ("Pay With Your Phone"). */
  label?: string;
  /** The quiet border, in modules; 4 by default. */
  border?: number;
  /** Width and height in pixels; without, it scales to its container. */
  size?: number;
  /** The dark modules' color; `#000000` by default. */
  dark?: string;
  /** The background's color; `#ffffff` by default. Keep it lighter than `dark`: phones read dark on light. */
  light?: string;
}
