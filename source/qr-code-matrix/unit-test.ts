import { expect, test } from "vitest";
import { createQrCodeMatrix } from "@sharadox/qr-code-web-library/qr-code-matrix";

test("encodes text as a square of dark and light modules, its finder patterns in the corners", () => {
  const matrix = createQrCodeMatrix("https://example.com/s/F-03");
  expect(matrix.size).toBeGreaterThanOrEqual(21);
  expect(matrix.modules).toHaveLength(matrix.size * matrix.size);
  const at = (x: number, y: number) => matrix.modules[y * matrix.size + x];
  for (const [x, y] of [
    [0, 0],
    [matrix.size - 1, 0],
    [0, matrix.size - 1],
    [6, 6],
    [3, 3],
  ])
    expect(at(x!, y!)).toBe(true);
  expect(at(7, 7)).toBe(false);
});

test("grows with a higher error correction level", () => {
  const text = "otpauth://totp/Example:ana?secret=JBSWY3DPEHPK3PXP&issuer=Example";
  expect(createQrCodeMatrix(text, { errorCorrection: "H" }).size).toBeGreaterThan(
    createQrCodeMatrix(text, { errorCorrection: "L" }).size,
  );
});
