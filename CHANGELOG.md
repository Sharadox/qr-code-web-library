# Changelog

What changed in each version of `@sharadox/qr-code-web-library`, newest first.

## 0.1.14

Documentation from its JSDoc: documentation.json, llms.txt and a short README, written by documentation-generate; a shorter agent guide.

## 0.1.13

Requires interface-web-library ^0.7.1 (was ^0.6.4), so applications on interface 0.7 install one copy of it. No API change: interface 0.7 only added EncryptionBadge.

## 0.1.12

interface-web-library 0.5.13: on a phone a card's buttons share the row even when drawn wide.

## 0.1.11

interface-web-library 0.5.12: a card's actions on one row, open lists never painted over.

## 0.1.10

One copy of each library: interface 0.5.11-development.80.

## 0.1.9

Interface 0.5.10-development.75 (one copy across the sites).

## 0.1.8

interface-web-library 0.5.9: notifications above dialogs.

## 0.1.7

Built with interface-web-library 0.5.8-development.69.

## 0.1.6

Uses interface-web-library 0.5.7-development.66 (NumberField sends pasted and filled-in numbers at once; Select never wider than its box), so every library of the platform installs one copy of it.

## 0.1.5

Uses the newest development builds (web-library 0.12.1-development.75, interface-web-library 0.5.5-development.59 and the libraries below them), so the Luis Pires Decor sites install one copy of each.

## 0.1.4

Uses interface-web-library 0.5.4-development.56 (and money-web-library 0.1.4-development.17, file-web-library 0.1.7-development.25 where it uses them), so the platform installs one copy of each.

## 0.1.3

interface-web-library 0.5.3: one copy.

## 0.1.2

Moves to interface-web-library 0.5.2-development.50 (Card and EditablePanel wrap their actions on narrow screens; FilterBar wraps), the one interface build every site shares.

## 0.1.1

interface-web-library 0.5.0's and web-library 0.12.1's development builds, the ones account-web-library and the Luis Pires Decor sites use, so a site holds one copy of each.

## 0.1.0

- `QrCode` moved here from account-web-library, drawn from `createQrCodeMatrix` and `drawQrCodePath`, with an error correction choice.
- `writeQrCodeSvg` for emails and files.
- `QrCodeScanner` and `createQrCodeReader`: the phone camera with BarcodeDetector or jsQR, permission handling, and the typed code.
