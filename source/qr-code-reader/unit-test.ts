// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const jsQR = vi.fn();
vi.mock("jsqr", () => ({ default: jsQR }));
const { createQrCodeReader } = await import("@sharadox/qr-code-web-library/qr-code-reader");

const sized = (width: number, height: number) => {
  const element = document.createElement("video");
  Object.defineProperty(element, "videoWidth", { value: width });
  Object.defineProperty(element, "videoHeight", { value: height });
  return element;
};

beforeEach(() => jsQR.mockReset());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("reads with the browser's BarcodeDetector when it knows QR codes", async () => {
  const detect = vi
    .fn()
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ rawValue: "F-03" }]);
  const BarcodeDetector = Object.assign(
    vi.fn(function () {
      return { detect };
    }),
    {
      getSupportedFormats: vi.fn().mockResolvedValue(["ean_13", "qr_code"]),
    },
  );
  vi.stubGlobal("BarcodeDetector", BarcodeDetector);
  const reader = await createQrCodeReader();
  expect(reader.method).toBe("barcode-detector");
  expect(BarcodeDetector).toHaveBeenCalledWith({ formats: ["qr_code"] });
  const source = sized(640, 480);
  expect(await reader.read(source)).toBeUndefined();
  expect(await reader.read(source)).toBe("F-03");
  expect(await reader.read(sized(0, 0))).toBeUndefined();
  expect(jsQR).not.toHaveBeenCalled();
});

test("falls back to jsQR on the video's pixels without BarcodeDetector, or when it doesn't know QR codes", async () => {
  vi.stubGlobal(
    "BarcodeDetector",
    Object.assign(vi.fn(), { getSupportedFormats: vi.fn().mockResolvedValue(["ean_13"]) }),
  );
  const pixels = { data: new Uint8ClampedArray(4 * 640 * 480), width: 640, height: 480 };
  const context = { drawImage: vi.fn(), getImageData: vi.fn().mockReturnValue(pixels) };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
  jsQR.mockReturnValueOnce(null).mockReturnValueOnce({ data: "https://example.com/s/F-03" });
  const reader = await createQrCodeReader();
  expect(reader.method).toBe("js-qr");
  const source = sized(640, 480);
  expect(await reader.read(source)).toBeUndefined();
  expect(await reader.read(source)).toBe("https://example.com/s/F-03");
  expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 640, 480);
  expect(jsQR).toHaveBeenCalledWith(pixels.data, 640, 480, { inversionAttempts: "attemptBoth" });
  expect(await reader.read(sized(0, 0))).toBeUndefined();
});

test("reads nothing when the page can't draw on a canvas", async () => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const reader = await createQrCodeReader();
  expect(reader.method).toBe("js-qr");
  expect(await reader.read(sized(640, 480))).toBeUndefined();
});
