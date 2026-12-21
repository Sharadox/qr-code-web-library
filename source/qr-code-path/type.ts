/** A QR code as one SVG path in a square of `size` units, quiet border included. */
export interface QrCodeDrawing {
  size: number;
  /** The dark modules, each a unit square: an SVG path's `d`. */
  path: string;
}
