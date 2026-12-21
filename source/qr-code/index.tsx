import { classNames } from "@sharadox/web-library/class-name";
import { createQrCodeMatrix } from "@sharadox/qr-code-web-library/qr-code-matrix";
import { drawQrCodePath } from "@sharadox/qr-code-web-library/qr-code-path";
import styles from "./index.module.scss";
import type { QrCodeProperties } from "@sharadox/qr-code-web-library/qr-code/type";

/**
 * A QR code drawn as one SVG path, dark modules on a light square with its quiet zone, so phones read it in any
 * style; it scales to its container (220 px at most, which a passed `className` may change).
 *
 * @example
 * <QrCode value={setup.uri} label="QR Code" />
 */
export function QrCode({ value, label, errorCorrection, className }: QrCodeProperties) {
  const { size, path } = drawQrCodePath(createQrCodeMatrix(value, { errorCorrection }));
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      className={classNames(styles.code, className)}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={path} fill="#000000" />
    </svg>
  );
}
