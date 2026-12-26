import type { QrCodeErrorCorrection } from "@sharadox/qr-code-web-library/qr-code-matrix/type";

export interface QrCodeProperties {
  /** What it holds (an address, an `otpauth://` address). */
  value: string;
  /** What it is, read aloud ("QR Code"). */
  label: string;
  /** `M` by default. */
  errorCorrection?: QrCodeErrorCorrection;
  className?: string;
}
