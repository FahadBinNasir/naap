# Naap · ناپ

An Urdu-first measurement register for tailors. The goal is to keep a shop working offline and make its register recoverable if a phone or paper notebook is lost.

## Live phone preview

The mobile folder contains the Expo SDK 58 TypeScript Android pilot. The existing HTML design preview is separate.

1. Install Expo Go compatible with SDK 58 from https://expo.dev/go on your phone. Connect both devices to the same trusted Wi-Fi.
2. From the repository root run `cd mobile`. On a fresh checkout install dependencies with `npm ci`.
3. Run `npm start -- --go --lan` and scan the terminal QR code using Expo Go on Android.
4. Look for the Urdu home screen with three illustrated actions. Try saving a fractional measurement, finding a customer or attaching a photo. See the [device checklist and release gates](docs/pilot.md). Keep Metro running while testing. Press Ctrl+C in its terminal to stop it.

If Windows blocks the connection, allow Node.js on your trusted private network only. Avoid public Wi-Fi and guest networks with client isolation.

**Use fictional data.** The mobile app saves locally in SQLite. Export an encrypted .naap file and keep the recovery key separately. There is no automatic cloud backup. Sign-in, payments, subscription checks and SMS are simulations.

## Try the HTML preview

Download the repository, extract it and open [preview/index.html](preview/index.html) in a browser. Keep the folders together. No installation or network connection is needed.

- Choose **نیا ناپ** to enter a measurement. Tap 43, then ½, then **اگلا**.
- Choose **پرانا ناپ** to find a customer or **تصویر لیں** to attach a register image.
- Open **مزید** for English, orders, backup, fees and settings.
- Use the desktop scenario selector or **نمونہ آزمائیں** on mobile to explore offline access, expiry and device changes. The demo code is 1234.

**Use fictional data only.** This is an interactive prototype. Login, SMS, billing and device checks are simulations. The browser stores demo records locally. Exported backups are unencrypted. Clearing browser data may remove local records.

## Project status

React Native with Expo is the mobile framework. Hosting, billing and release channels remain open. The files under preview are a design reference. See [product requirements](docs/product.md) and [in-app updates](docs/updates.md).

The [app icon](assets/Naap-icon.svg) is available as SVG and PNG. Third-party notices for Lucide and Noto Sans Arabic are in [licenses](licenses/).

See [manual activation](docs/activation.md) for live subscription checks, operator commands and deployment. Expo Go defaults to the demo. Release builds require activation.

[Android download site](https://naap.fahadbinnasir.tech/) · [English](https://naap.fahadbinnasir.tech/?lang=en) · [Release procedure](docs/downloads.md)
