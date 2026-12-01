# Copilot prompt

Build a Japanese-language Vercel demo for Pi Network authentication and a small
Pi Testnet user-to-app payment. Put the implementation requirements in
`public/create-instructions.md` and follow them to implement the app.

Important environment requirement: `PI_SANDBOX=false`. Pi SDK sandbox mode is
not the same thing as a Testnet guarantee. Never treat a payment as successful
unless the server verifies through the Pi Platform API that its network is
`Pi Testnet`. Reject payments on any other network. Keep the Pi Server API key
server-only, verify authentication tokens through `/v2/me`, and implement
server-side approval and completion for payments.
