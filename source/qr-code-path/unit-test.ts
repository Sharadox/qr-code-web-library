import { expect, test } from "vitest";
import { drawQrCodePath } from "@sharadox/qr-code-web-library/qr-code-path";

test("draws each dark module as a unit square, inside a quiet border", () => {
  const drawing = drawQrCodePath({ size: 2, modules: [true, false, false, true] });
  expect(drawing).toEqual({ size: 10, path: "M4 4h1v1h-1zM5 5h1v1h-1z" });
  expect(drawQrCodePath({ size: 2, modules: [true, false, false, false] }, 0)).toEqual({
    size: 2,
    path: "M0 0h1v1h-1z",
  });
});
