# @sharadox/qr-code-web-library

QR codes for web applications, both ways:

- **Drawing:** `createQrCodeMatrix(text)` encodes, `drawQrCodePath(matrix)` draws the dark modules as one SVG path inside the quiet border, `<QrCode>` shows it in React, and `writeQrCodeSvg(text)` writes a standalone SVG for emails and files. Dark on a light square in every style, so phones always read it.
- **Reading:** `<QrCodeScanner>` reads a code with the phone's back camera (the browser's `BarcodeDetector` where it knows QR codes, `jsQR` elsewhere), asks for the camera only when the person presses Start (or starts by itself when it is already allowed), says so when the camera is refused or missing, and always offers typing the code instead.

## Install

```sh
pnpm add @sharadox/qr-code-web-library
```

`QrCode` needs React 19; `QrCodeScanner` also needs Next.js 16 and `@sharadox/interface-web-library`'s buttons and fields (0.7, installed with it, so applications share one copy). The scanner needs a secure page (https or localhost): browsers give the camera to nothing else. Its words are passed in, in the page's language.

## Examples

```tsx
import { QrCode } from "@sharadox/qr-code-web-library/qr-code";
import { QrCodeScanner } from "@sharadox/qr-code-web-library/qr-code-scanner";

<QrCode value="https://example.com/s/F-03" label="QR Code" />;

<QrCodeScanner
  words={{
    start: "Start Camera",
    stop: "Stop Camera",
    camera: "Camera",
    aim: "Point the camera at the QR code.",
    refused: "The camera isn't allowed: allow it in the browser's settings, or type the code.",
    unavailable: "There's no camera here: type the code.",
    type: "Type the Code",
    code: "Code",
    open: "Open",
  }}
  onRead={(text) => router.push(`/scan/${encodeURIComponent(text)}`)}
/>;
```

```ts
import { writeQrCodeSvg } from "@sharadox/qr-code-web-library/qr-code-svg";

writeQrCodeSvg("https://example.com/pay/123", { label: "Pay With Your Phone", size: 160 }); // "<svg …>…</svg>"
```

## API

Every import is `@sharadox/qr-code-web-library/<path>`; types are in `<path>/type`.

| Import            | Export                                                                                                                                                                                                                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qr-code-matrix`  | `createQrCodeMatrix(text, { errorCorrection?: "L" \| "M" \| "Q" \| "H" })` → `{ size, modules }` (row by row, true where dark; `M` by default)                                                                                                                                                                       |
| `qr-code-path`    | `drawQrCodePath(matrix, border = 4)` → `{ size, path }`: one SVG path of unit squares in a `size` × `size` square, border included                                                                                                                                                                                   |
| `qr-code-svg`     | `writeQrCodeSvg(text, { label?, border?, size?, dark?, light?, errorCorrection? })` → a standalone SVG document (`#000000` on `#ffffff` by default)                                                                                                                                                                  |
| `qr-code`         | `<QrCode value label errorCorrection? className? />`: an image named by its label, scaling to its container, 220 px at most (a passed `className` wins)                                                                                                                                                              |
| `qr-code-reader`  | `createQrCodeReader()` → `{ method: "barcode-detector" \| "js-qr", read(video) }`: the text of a QR code in a playing video's current frame, if any                                                                                                                                                                  |
| `qr-code-scanner` | `<QrCodeScanner words onRead className? />` ("use client"): the camera with an aiming frame, Start and Stop, the typed code; `onRead(text)` once, the camera off by then; `QrCodeScannerWords` (`start`, `stop`, `camera`, `aim`, `refused`, `unavailable`, `type`, `code`, `open`) and `QrCodeScannerState` in type |

## Develop

`pnpm verify` runs formatting, lint, type-check, tests with 100% coverage and the build. Branches follow `<feature>.development` → `development` → `index`, and releases are `v<version>` tags on `index`.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience. It uses [qrcode](https://github.com/soldair/node-qrcode) (MIT) and [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0).
