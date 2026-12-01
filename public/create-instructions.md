# Create instructions: Pi Network Testnet demo

## Goal

Create a small Japanese-language web app that can be deployed to Vercel. Users
can verify Pi Browser authentication and try a 0.001 Pi user-to-app payment.
This is a demo, not a production store.

## Required behavior

- Use the Pi JavaScript SDK v2.0 for sign-in and payment creation.
- Request the `username` and `payments` scopes. Verify the SDK access token on
  the server with `GET https://api.minepi.com/v2/me` before displaying a
  signed-in state. Never trust client-supplied identity details.
- Set `PI_SANDBOX=false` in the example environment configuration, and pass
  that value to `Pi.init`. Sandbox mode and Testnet are distinct settings.
- A payment is only accepted if the server-side Pi payment record says
  `network: "Pi Testnet"`, `direction: "user_to_app"`, has the expected demo
  amount, memo, and metadata, and is not cancelled. Reject all other networks,
  including `Pi Network`. Show users a clear warning that `false` disables SDK
  sandbox mode and that only a verified Testnet payment will be approved.
- Complete the Pi SDK payment lifecycle on the server: approve via
  `POST /v2/payments/{paymentId}/approve`, then complete via
  `POST /v2/payments/{paymentId}/complete` with the transaction ID. Before
  completion, fetch the payment from Pi and verify its fields, transaction ID,
  and transaction verification status. Handle repeated callbacks idempotently.
- Keep `PI_API_KEY` exclusively on the server. Never log or return credentials.
- Use server routes compatible with Vercel, accessible/mobile-friendly
  Japanese UI, and explicit error and pending states.
- Do not simulate a successful payment. A success state requires a successful
  Pi Platform API completion response with a verified Testnet payment.

## Environment

Provide `.env.example` with:

```dotenv
PI_SANDBOX=false
PI_API_KEY=
```

For actual use, configure the Pi app and its Testnet availability in the Pi
Developer Portal and use a Pi Browser account with Testnet funds. If the
Platform API reports a non-Testnet network, the demo must refuse the payment.

## Validation

Run the project's type check and production build. Document local setup and
Vercel environment configuration in the README.
