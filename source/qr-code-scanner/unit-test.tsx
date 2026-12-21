// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { QrCodeScannerWords } from "@sharadox/qr-code-web-library/qr-code-scanner/type";

const read = vi.fn();
vi.mock("@sharadox/qr-code-web-library/qr-code-reader", () => ({
  createQrCodeReader: async () => ({ method: "barcode-detector", read }),
}));
const { QrCodeScanner } = await import("@sharadox/qr-code-web-library/qr-code-scanner");

const words: QrCodeScannerWords = {
  start: "Start Camera",
  stop: "Stop Camera",
  camera: "Camera",
  aim: "Point the camera at the QR code.",
  refused: "The camera isn't allowed.",
  unavailable: "There's no camera here.",
  type: "Type the Code",
  code: "Code",
  open: "Open",
};
const stop = vi.fn();
const stream = { getTracks: () => [{ stop }] };

function camera({
  permission,
  media = vi.fn().mockResolvedValue(stream),
}: {
  permission?: PermissionState | Error;
  media?: ReturnType<typeof vi.fn> | null;
}) {
  vi.stubGlobal("navigator", {
    ...navigator,
    mediaDevices: media ? { getUserMedia: media } : undefined,
    permissions:
      permission === undefined
        ? undefined
        : {
            query:
              permission instanceof Error
                ? vi.fn().mockRejectedValue(permission)
                : vi.fn().mockResolvedValue({ state: permission }),
          },
  });
  return media;
}

beforeEach(() => {
  read.mockReset().mockResolvedValue(undefined);
  stop.mockReset();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "srcObject", "set").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("starts by itself when the camera is already allowed, and gives the first code it reads, once", async () => {
  const media = camera({ permission: "granted" })!;
  const onRead = vi.fn();
  render(<QrCodeScanner words={words} onRead={onRead} />);
  expect((await screen.findByLabelText("Camera")).tagName).toBe("VIDEO");
  expect(media).toHaveBeenCalledWith({ video: { facingMode: { ideal: "environment" } }, audio: false });
  expect(screen.getByText(words.aim)).toBeTruthy();
  await waitFor(() => expect(read).toHaveBeenCalled());
  read.mockResolvedValue("F-03");
  await waitFor(() => expect(onRead).toHaveBeenCalledWith("F-03"));
  expect(stop).toHaveBeenCalled();
  expect(screen.queryByLabelText("Camera")).toBeNull();
  expect(onRead).toHaveBeenCalledTimes(1);
});

test("waits for a press when the browser will ask, and stops the camera when told", async () => {
  const media = camera({ permission: "prompt" })!;
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await act(async () => {});
  expect(media).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: words.start }));
  await waitFor(() => expect(screen.getByRole("button", { name: words.stop })).toBeTruthy());
  fireEvent.click(screen.getByRole("button", { name: words.stop }));
  expect(stop).toHaveBeenCalled();
  expect(screen.getByRole("button", { name: words.start })).toBeTruthy();
});

test("waits for a press when the browser can't tell the permission", async () => {
  camera({ permission: new TypeError("camera is not a permission name") });
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await waitFor(() => expect(screen.getByRole("button", { name: words.start })).toBeTruthy());
  cleanup();
  camera({});
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await waitFor(() => expect(screen.getByRole("button", { name: words.start })).toBeTruthy());
});

test("offers the typed code when the camera is refused, now or before", async () => {
  camera({ permission: "prompt", media: vi.fn().mockRejectedValue(new DOMException("no", "NotAllowedError")) });
  const onRead = vi.fn();
  render(<QrCodeScanner words={words} onRead={onRead} />);
  fireEvent.click(await screen.findByRole("button", { name: words.start }));
  expect(await screen.findByText(words.refused)).toBeTruthy();
  fireEvent.change(screen.getByLabelText(words.code), { target: { value: "  F-03 " } });
  fireEvent.click(screen.getByRole("button", { name: words.open }));
  expect(onRead).toHaveBeenCalledWith("F-03");
  cleanup();
  const media = camera({ permission: "denied" })!;
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  expect(await screen.findByText(words.refused)).toBeTruthy();
  expect(media).not.toHaveBeenCalled();
});

test("offers the typed code when there is no camera", async () => {
  camera({ permission: "prompt", media: vi.fn().mockRejectedValue(new DOMException("none", "NotFoundError")) });
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: words.start }));
  expect(await screen.findByText(words.unavailable)).toBeTruthy();
  cleanup();
  camera({ permission: "granted", media: null });
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  expect(await screen.findByText(words.unavailable)).toBeTruthy();
  expect(screen.getByLabelText(words.code)).toBeTruthy();
});

test("opens the typed code on request, and ignores an empty one", async () => {
  camera({ permission: "prompt" });
  const onRead = vi.fn();
  render(<QrCodeScanner words={words} onRead={onRead} />);
  expect(screen.queryByLabelText(words.code)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: words.type }));
  fireEvent.click(screen.getByRole("button", { name: words.open }));
  expect(onRead).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: words.type })).toBeNull();
});

test("lets the camera go when it leaves the page, even while it is still starting", async () => {
  camera({ permission: "granted" });
  const { unmount } = render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await waitFor(() => expect(screen.getByRole("button", { name: words.stop })).toBeTruthy());
  unmount();
  expect(stop).toHaveBeenCalled();
  stop.mockReset();
  let resolve: (value: typeof stream) => void = () => {};
  camera({ permission: "granted", media: vi.fn().mockReturnValue(new Promise((done) => (resolve = done))) });
  const later = render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await act(async () => {});
  later.unmount();
  await act(async () => resolve(stream));
  expect(stop).toHaveBeenCalled();
});

test("says the camera can't be used when the video won't play", async () => {
  camera({ permission: "granted" });
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new DOMException("busy", "NotReadableError"));
  render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  expect(await screen.findByText(words.unavailable)).toBeTruthy();
  expect(stop).toHaveBeenCalled();
});

test("does nothing more once it has left the page while waiting on the browser", async () => {
  const pending = <T,>() => {
    let settle: { resolve: (value: T) => void; reject: (error: unknown) => void } = {
      resolve: () => {},
      reject: () => {},
    };
    const promise = new Promise<T>((resolve, reject) => (settle = { resolve, reject }));
    return { promise, ...settle };
  };
  const permission = pending<{ state: PermissionState }>();
  const media = vi.fn();
  vi.stubGlobal("navigator", {
    ...navigator,
    mediaDevices: { getUserMedia: media },
    permissions: { query: () => permission.promise },
  });
  render(<QrCodeScanner words={words} onRead={vi.fn()} />).unmount();
  await act(async () => permission.resolve({ state: "granted" }));
  expect(media).not.toHaveBeenCalled();

  const refusal = pending<typeof stream>();
  camera({ permission: "granted", media: vi.fn().mockReturnValue(refusal.promise) });
  const refused = render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await act(async () => {});
  refused.unmount();
  await act(async () => refusal.reject(new DOMException("no", "NotAllowedError")));

  const playing = pending<void>();
  camera({ permission: "granted" });
  vi.mocked(HTMLMediaElement.prototype.play).mockReturnValue(playing.promise);
  const played = render(<QrCodeScanner words={words} onRead={vi.fn()} />);
  await screen.findByLabelText("Camera");
  played.unmount();
  await act(async () => playing.reject(new DOMException("gone", "AbortError")));

  const reading = pending<string>();
  vi.mocked(HTMLMediaElement.prototype.play).mockResolvedValue(undefined);
  read.mockReturnValue(reading.promise);
  const onRead = vi.fn();
  const looked = render(<QrCodeScanner words={words} onRead={onRead} />);
  await waitFor(() => expect(read).toHaveBeenCalled());
  looked.unmount();
  await act(async () => reading.resolve("F-03"));
  expect(onRead).not.toHaveBeenCalled();
});
