QR codes for web applications, both ways:

- **Drawing:** `createQrCodeMatrix(text)` encodes, `drawQrCodePath(matrix)` draws the dark modules as one SVG path inside the quiet border, `<QrCode>` shows it in React, and `writeQrCodeSvg(text)` writes a standalone SVG for emails and files. Dark on a light square in every style, so phones always read it.
- **Reading:** `<QrCodeScanner>` reads a code with the phone's back camera (the browser's `BarcodeDetector` where it knows QR codes, `jsQR` elsewhere), asks for the camera only when the person presses Start (or starts by itself when it is already allowed), says so when the camera is refused or missing, and always offers typing the code instead.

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
