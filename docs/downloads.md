# Android downloads

The static site in site/ is the root of https://naap.fahadbinnasir.tech. The default language is Urdu. Use ?lang=en or ?lang=ur for a direct link. The ten-second preview uses the app's SVG illustrations and fictional data. It does not touch the subscription API.

## Release procedure

1. Increment expo.android.versionCode in mobile/app.json and set the public version string. Keep the application ID tech.fahadbinnasir.naap and the same signing certificate.
2. Run Android release candidate on the trusted main branch in GitHub Actions. Get the android-unsigned artifact from that run. It contains the ARM32 and ARM64 native libraries. Never distribute the unsigned build.
3. Sign locally using Android Build Tools apksigner with the original PKCS12 key, alias naap. Keep all key material outside the checkout. The Windows signing profile uses a DPAPI-protected password bound to the current user and computer. Back up both the key and its recoverable password in a secure offline vault. Copying only the protected password file to a new PC will not recover it.
4. Verify the APK with apksigner verify --verbose --print-certs and check the package, version and supported ABIs with aapt2 dump badging. Compare the certificate fingerprint to the prior release. Test clean install, activation, existing-register upgrades and offline startup on a real device.
5. Update the download metadata in site/index.html. Stage the signed file outside the public directory on the same filesystem. Verify SHA-256 and move it into /opt/naap/site/Naap.apk atomically. Keep the previous signed artifact outside the public directory. Do not clear or replace the ledger directory.
6. Confirm both language variants, APK content type, attachment disposition, public file hash, /health and a 401 for an unauthenticated POST to /v1/status.

## Hosting

Deploy backend/compose.yaml, backend/Site.Caddyfile and the contents of site/ under /opt/naap alongside the existing ledger modules. The web container mounts only the readable /opt/naap/site directory and its configuration. Start it with docker compose up -d --no-deps web. Use backend/naap.caddy as the Naap virtual host in the external reverse proxy on stack_default. Validate before reloading. Retain the other virtual hosts.

The APK is a separate release artifact. Never commit it or a signing key to this repository.

## Version 1.0.0

- GitHub Actions run 51356179495, application build 4070237, version code 1
- Signing certificate SHA-256: 1c559a7621e33c6a1414474091d1e404bfcb409496c71886e85e17049e0d58f1
- Signed APK SHA-256: 5bb8b0fcb568e8461e460e25fc6ce7b2914fdae71dddc252748c07f2e09b4c07
- 39,500,924 bytes, minimum Android API 24, armeabi-v7a and arm64-v8a
