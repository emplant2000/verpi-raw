# Pi Network Testnet demo

Pi Browserでのログイン確認と、0.001 PiのTestnet決済を試すVercel向けデモです。
Pi Platform APIが決済ネットワークを `Pi Testnet` と検証した場合のみ、決済を承認・完了します。
このデモは実Piを使った決済を受け付けません。

## 開発

```bash
npm install
cp .env.example .env.local
```

`.env.local` にPi Developer Portalで発行したサーバーAPIキーを設定します。
`PI_SANDBOX=false` はSDKのSandboxモードを無効にする設定です。Testnetの保証ではなく、
Pi Platform APIが `Pi Network` を返した場合は決済が拒否されます。Pi Browserおよび
Testnet用に設定されたPiアプリ・アカウントを使用してください。

```bash
npm run dev
npm run typecheck
npm run build
```

Pi SDKの認証・決済機能はPi Browserで利用してください。一般的なブラウザではSDK機能が
利用できない場合があります。

## Vercel

プロジェクト設定の Environment Variables に `PI_SANDBOX=false` と `PI_API_KEY` を設定して
デプロイしてください。`PI_API_KEY` はサーバー専用の秘密情報です。`NEXT_PUBLIC_` を付けたり、
クライアントコードに含めたりしないでください。Pi Developer Portal側でもアプリURLを登録し、
Testnet環境が利用できるよう設定してください。

実際の決済可否はPi SDKとPi Platform APIが返すネットワークによって決まります。Testnet以外の
ネットワークや、未検証・キャンセル済みの決済はサーバーで拒否されます。

## 実装資料

- [Copilot prompt](./prompt.md)
- [Create instructions](./public/create-instructions.md)
- [Pi Platform SDK reference](https://github.com/pi-apps/pi-platform-docs/blob/master/SDK_reference.md)
