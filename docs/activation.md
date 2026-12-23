# Manual activation

The hosted service tracks a Pakistani mobile number, payment references, expiry and one active device token per shop. It never receives customer measurements or register photos. It cannot restore a lost register. Keep separate encrypted exports.

## Operator workflow

Verify that the payment actually settled and confirm the shop owner's phone independently before issuing a code. From the repository root on the authorized Windows laptop, substitute the real values for the placeholders.

```powershell
.\backend\shop.ps1 approve -Phone '+923XXXXXXXXX' -Reference 'PROVIDER:TRANSACTION_ID'
.\backend\shop.ps1 issue -Phone '+923XXXXXXXXX'
```

Approval adds one UTC calendar month from the later of the current time and the existing expiry. Always reuse the original reference for retries. For normal renewals only approve, then have the tailor refresh the plan. For initial activation or verified phone replacement, give the 15-minute code to the shop privately. Issuing a fresh code replaces an unused code. Redeeming it invalidates the prior token on the server. A disconnected phone may retain access until its cached window ends.

Release builds use the server. For Expo Go set EXPO_PUBLIC_NAAP_LIVE=1 in mobile/.env.local and restart Metro. Leave unset for the development demo. Use a separate test register. Pairing does not isolate or erase existing local records. Do not share a device between shops.

The offline window is provisionally 24 hours, capped by payment expiry. Set NAAP_OFFLINE_HOURS in compose.yaml to change it. A modified app or manipulated device clock could bypass local controls. No SMS, automated billing, trial, or cloud register sync is enabled.

## Deployment and migration

Use Node 24 for local tests in backend. Run npm test. The server requires NAAP_DB, a private path. Initialize only a fresh installation with node server.mjs init. Then run node server.mjs serve. The default listener is localhost on port 8787.

On the VPS, /opt/naap holds the Compose file and both server modules. The private directory must be owned by UID 1000 with mode 0700. Only Caddy exposes HTTPS. The proxy uses naap-ledger:8787 over the external stack_default Docker network. No admin endpoint exists. Redeploy changed bind-mounted modules with docker compose up -d --force-recreate after testing.

Before migrating, pause approvals and pairing, run docker compose exec -T api node server.mjs backup /data/move.sqlite with an unused filename, and transfer the snapshot over SSH to private storage. Test integrity and restore on a separate host before switching DNS. Never commit the ledger or snapshots. Arrange scheduled encrypted off-server copies before real onboarding.
