/** How much of a code can be damaged and still read: about 7% (`L`), 15% (`M`), 25% (`Q`) or 30% (`H`). */
export type QrCodeErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrCodeMatrixOptions {
  /** `M` by default. */
  errorCorrection?: QrCodeErrorCorrection;
}

/** A QR code's modules, row by row: `modules[y * size + x]` is true where it is dark. */
export interface QrCodeMatrix {
  size: number;
  modules: readonly boolean[];
}
