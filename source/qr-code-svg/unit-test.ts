import { expect, test } from "vitest";
import { writeQrCodeSvg } from "@sharadox/qr-code-web-library/qr-code-svg";

test("writes a standalone SVG: a light square, the dark modules as one path, and its name", () => {
  const svg = writeQrCodeSvg("https://example.com", { label: 'Scan <to> "pay" & go' });
  expect(svg).toMatch(
    /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 (\d+) \1" role="img" aria-label="Scan &lt;to&gt; &quot;pay&quot; &amp; go" shape-rendering="crispEdges">/,
  );
  expect(svg).toContain('<rect width="');
  expect(svg).toContain('fill="#ffffff"');
  expect(svg).toMatch(/<path d="M\d+ \d+h1v1h-1z[^"]*" fill="#000000"\/><\/svg>$/);
});

test("takes its colors, border and size from the options", () => {
  const svg = writeQrCodeSvg("1", {
    dark: "rgb(1, 2, 3)",
    light: "transparent",
    border: 0,
    size: 120,
    errorCorrection: "H",
  });
  expect(svg).toContain('viewBox="0 0 21 21"');
  expect(svg).toContain('width="120" height="120"');
  expect(svg).not.toContain("aria-label");
  expect(svg).toContain('fill="rgb(1, 2, 3)"');
  expect(svg).toContain('fill="transparent"');
});
