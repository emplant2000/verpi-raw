"use client";

import { useCallback, useEffect, useState } from "react";
import type { PaymentDTO, PiSdk } from "@/types/pi";

type Props = {
  sandboxMode: boolean;
};

type Notice = {
  kind: "success" | "error" | "info";
  text: string;
};

const AMOUNT = 0.001;
const MEMO = "Pi Testnetデモアイテム";
const METADATA = { purpose: "testnet-demo", productId: "demo-item-001" };

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json()) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(result.error ?? "リクエストに失敗しました。");
  }
  return result;
}

export default function DemoClient({ sandboxMode }: Props) {
  const [sdkReady, setSdkReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>({
    kind: "info",
    text: "Pi Browserで開き、Piアカウントに接続してください。",
  });
  const [receipt, setReceipt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const initialize = () => {
      if (!window.Pi) return;
      window.Pi.init({ version: "2.0", sandbox: sandboxMode });
      if (active) setSdkReady(true);
    };

    if (window.Pi) {
      initialize();
    } else {
      const script = document.createElement("script");
      script.src = "https://sdk.minepi.com/pi-sdk.js";
      script.async = true;
      script.onload = initialize;
      script.onerror = () => {
        if (active) {
          setNotice({ kind: "error", text: "Pi SDKを読み込めませんでした。" });
        }
      };
      document.head.appendChild(script);
    }

    return () => {
      active = false;
    };
  }, [sandboxMode]);

  const completePayment = useCallback(async (paymentId: string, txid: string) => {
    await postJson("/api/payments/complete", { paymentId, txid });
    setReceipt(txid);
    setNotice({
      kind: "success",
      text: "Pi Testnetで決済が検証され、完了しました。",
    });
  }, []);

  const signIn = async () => {
    if (!window.Pi || !sdkReady) {
      setNotice({
        kind: "error",
        text: "Pi SDKが利用できません。Pi Browserで開いてください。",
      });
      return;
    }

    setBusy(true);
    setNotice({ kind: "info", text: "Piアカウントを確認しています…" });
    try {
      const auth = await window.Pi.authenticate(
        ["username", "payments"],
        (payment: PaymentDTO) => {
          const txid = payment.transaction?.txid;
          if (txid) {
            void completePayment(payment.identifier, txid).catch((error: unknown) => {
              setNotice({
                kind: "error",
                text:
                  error instanceof Error
                    ? error.message
                    : "未完了の決済を処理できませんでした。",
              });
            });
          }
        },
      );
      const verified = await postJson<{ username?: string }>("/api/auth/verify", {
        accessToken: auth.accessToken,
      });
      setUsername(verified.username ?? auth.user.username ?? "Piユーザー");
      setNotice({ kind: "success", text: "Piアカウントを確認しました。" });
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "ログインに失敗しました。",
      });
    } finally {
      setBusy(false);
    }
  };

  const startPayment = () => {
    if (!window.Pi || !username) return;
    setBusy(true);
    setReceipt(null);
    setNotice({ kind: "info", text: "決済の準備をしています…" });
    window.Pi.createPayment(
      { amount: AMOUNT, memo: MEMO, metadata: METADATA },
      {
        onReadyForServerApproval: async (paymentId) => {
          try {
            await postJson("/api/payments/approve", { paymentId });
            setNotice({
              kind: "info",
              text: "Testnet決済を承認しました。Pi Walletで内容を確認してください。",
            });
          } catch (error) {
            setNotice({
              kind: "error",
              text:
                error instanceof Error
                  ? error.message
                  : "Testnet決済を承認できませんでした。",
            });
            setBusy(false);
          }
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
          try {
            await completePayment(paymentId, txid);
          } catch (error) {
            setNotice({
              kind: "error",
              text:
                error instanceof Error
                  ? error.message
                  : "決済完了を確認できませんでした。",
            });
          } finally {
            setBusy(false);
          }
        },
        onCancel: () => {
          setBusy(false);
          setNotice({ kind: "info", text: "決済はキャンセルされました。" });
        },
        onError: (error) => {
          setBusy(false);
          setNotice({ kind: "error", text: error.message || "決済に失敗しました。" });
        },
      },
    );
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Pi Demo ホーム">
          <span className="brand-mark">π</span>
          <span>PI / PLAYGROUND</span>
        </a>
        <span className="network-badge">
          <span className="live-dot" />
          TESTNET ONLY
        </span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span /> PI ECOSYSTEM · DEVELOPER DEMO</div>
        <h1>
          Piでつながる、
          <br />
          <span>小さな体験。</span>
        </h1>
        <p className="hero-copy">
          Pi Browserでログインして、Testnetの少額決済を体験できるデモです。
          実際のPiを使った決済は行いません。
        </p>

        <div className="demo-card">
          <div className="card-heading">
            <div>
              <span className="section-label">01 / YOUR ACCOUNT</span>
              <h2>Piアカウント</h2>
            </div>
            <div className="account-icon" aria-hidden="true">π</div>
          </div>

          <div className="account-row">
            <div className="avatar">{username ? username.slice(0, 1).toUpperCase() : "?"}</div>
            <div className="account-details">
              <span className="muted-label">接続状態</span>
              <strong>{username ? `@${username}` : "未接続"}</strong>
            </div>
            <span className={username ? "status-chip connected" : "status-chip"}>
              <span /> {username ? "CONNECTED" : "WAITING"}
            </span>
          </div>

          {!username && (
            <button className="button button-dark" onClick={signIn} disabled={busy || !sdkReady}>
              {busy ? "確認中…" : sdkReady ? "Piでログイン" : "Pi SDKを準備中…"}
              <span aria-hidden="true">↗</span>
            </button>
          )}

          <div className="divider" />

          <div className="card-heading payment-heading">
            <div>
              <span className="section-label">02 / TESTNET PAYMENT</span>
              <h2>デモアイテム</h2>
            </div>
            <span className="item-tag">DIGITAL ITEM</span>
          </div>
          <div className="item-row">
            <div className="item-art" aria-hidden="true"><span>✳</span></div>
            <div className="item-details">
              <strong>Pi Explorer Badge</strong>
              <span>Testnet限定デジタルバッジ</span>
            </div>
            <div className="price">
              <strong>0.001</strong>
              <span>π</span>
            </div>
          </div>
          <button
            className="button button-pi"
            onClick={startPayment}
            disabled={!username || busy || !sdkReady}
          >
            {busy ? "決済を処理中…" : "Testnetで支払う"}
            <span aria-hidden="true">→</span>
          </button>
          <p className="wallet-note">Pi Walletで内容を確認してから承認してください。</p>
        </div>

        <div className={`notice notice-${notice.kind}`} role="status" aria-live="polite">
          <span className="notice-icon" aria-hidden="true">
            {notice.kind === "success" ? "✓" : notice.kind === "error" ? "!" : "i"}
          </span>
          <span>{notice.text}</span>
        </div>

        {receipt && (
          <div className="receipt">
            <span>VERIFIED TESTNET TX</span>
            <code>{receipt}</code>
          </div>
        )}

        <div className="warning">
          <span className="warning-icon" aria-hidden="true">!</span>
          <p>
            <strong>Testnetのみ</strong>
            <br />
            PI_SANDBOX=false はSDKのSandboxモードを無効にします。Pi APIでネットワークが
            「Pi Testnet」と確認できない場合、サーバーは決済を承認しません。
          </p>
        </div>
      </section>

      <footer>
        <span>BUILT FOR THE PI ECOSYSTEM</span>
        <span>DEMO · NO MAINNET PAYMENTS</span>
      </footer>
    </main>
  );
}
