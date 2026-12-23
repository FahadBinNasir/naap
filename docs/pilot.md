# Naap Android pilot

Use fictional records. The Expo Go project opens directly into a local register. The phone account screens are demonstrations and do not isolate different users. The on-device database and register photos rely on the app sandbox. Only the exported backup is encrypted.

## Phone checks

1. Open the project in Expo Go on the same Wi-Fi as Metro. Use Reload if a previous Fast Refresh left a red error screen. Check that Urdu letters join and the bottom action stays visible with the keyboard open.
2. Add a fictional customer, enter 43½, skip to another field and leave the draft. After the app loads, disable network access. Resume the draft, add a note and save. Check that the customer can be found offline. Reconnect before reloading Expo Go because the development client may need Metro to start.
3. Add a family member with the same phone number. Verify both names appear and the first fit stays unchanged. Try a photo of a blank sheet, deny camera access once and try the gallery.
4. Create an order with a deposit. Change the customer's fit and check that the order still has its original measurements. Mark it delivered.
5. Under More, try English, larger text and dark mode. Check Android Back from each screen.
6. Export a backup. Store the recovery key separately from the .naap file. Save the file somewhere accessible from another phone. Sharing alone does not prove it was saved. Verify a wrong key fails and the original register is unchanged. Restore on a spare test installation and compare photos, notes, drafts, family members and tickets. A confirmed restore replaces the current register.
7. Try the monthly plan examples. In expired mode, verify reading and exporting still work while new entries are blocked. Return to Normal access. Use My phone to try account creation with the example number and code 1234. There is no real SMS or charge.

## Release gates

- Run npm run typecheck and npm test from mobile with Node 22.13+ or a current Node 24 release. The tests exercise handlers, local SQLite and archive logic with native adapters substituted. They do not validate Expo Go rendering, native camera permissions or Android file sharing.
- Verify the checks above on a low-memory Android device and repeat cold starts without Metro on a standalone build.
- Select and connect backend, identity, billing and recovery services before accepting customer data. The local queue has no remote consumer. Losing the phone without a separate backup loses the register. Clearing storage resets the example subscription.
- Establish server-side trial history, revocation, bounded offline access and conflict handling. Decide how to recover keys. Validate a real restore to a replacement phone.
- Configure the application ID, signing, update service and distribution channel. Verify upgrade, migration and rollback on signed APKs. Expo Go uses example update states.
