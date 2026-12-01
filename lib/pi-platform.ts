import "server-only";
import type { PaymentDTO } from "@/types/pi";

const API_BASE = "https://api.minepi.com/v2";
export const DEMO_AMOUNT = 0.001;
export const DEMO_MEMO = "Pi Testnetデモアイテム";
export const DEMO_METADATA = { purpose: "testnet-demo", productId: "demo-item-001" };

export class PiApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "PiApiError";
  }
}

function getApiKey(): string {
  const key = process.env.PI_API_KEY;
  if (!key) {
    throw new PiApiError("サーバーにPI_API_KEYが設定されていません。", 503);
  }
  return key;
}

async function piRequest<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Key ${getApiKey()}`,
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new PiApiError(
      response.status >= 500
        ? "Pi Platform APIでエラーが発生しました。"
        : "Pi Platform APIがリクエストを拒否しました。",
      response.status,
    );
  }
  return (await response.json()) as T;
}

export async function verifyAccessToken(accessToken: string): Promise<{ username?: string }> {
  const response = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new PiApiError("Piアカウントを検証できませんでした。", response.status);
  }
  const user = (await response.json()) as { username?: unknown };
  return typeof user.username === "string" ? { username: user.username } : {};
}

export async function getPayment(paymentId: string): Promise<PaymentDTO> {
  return piRequest<PaymentDTO>(`/payments/${encodeURIComponent(paymentId)}`);
}

export function isExpectedTestnetPayment(payment: PaymentDTO): boolean {
  return (
    payment.network === "Pi Testnet" &&
    payment.direction === "user_to_app" &&
    payment.amount === DEMO_AMOUNT &&
    payment.memo === DEMO_MEMO &&
    payment.metadata?.purpose === DEMO_METADATA.purpose &&
    payment.metadata?.productId === DEMO_METADATA.productId &&
    !payment.status.cancelled &&
    !payment.status.user_cancelled
  );
}

export async function approvePayment(paymentId: string): Promise<PaymentDTO> {
  const payment = await getPayment(paymentId);
  if (!isExpectedTestnetPayment(payment)) {
    throw new PiApiError("Pi Testnetの正規デモ決済ではないため、承認できません。", 400);
  }
  if (payment.status.developer_approved) return payment;
  return piRequest<PaymentDTO>(
    `/payments/${encodeURIComponent(paymentId)}/approve`,
    { method: "POST" },
  );
}

export async function completePayment(paymentId: string, txid: string): Promise<PaymentDTO> {
  const payment = await getPayment(paymentId);
  if (!isExpectedTestnetPayment(payment)) {
    throw new PiApiError("Pi Testnetの正規デモ決済ではないため、完了できません。", 400);
  }
  if (
    !payment.transaction ||
    payment.transaction.txid !== txid ||
    !payment.transaction.verified ||
    !payment.status.transaction_verified
  ) {
    throw new PiApiError("Pi Testnet上で決済トランザクションを検証できませんでした。", 400);
  }
  if (payment.status.developer_completed) return payment;

  const completed = await piRequest<PaymentDTO>(
    `/payments/${encodeURIComponent(paymentId)}/complete`,
    { method: "POST", body: { txid } },
  );
  if (
    !isExpectedTestnetPayment(completed) ||
    !completed.status.developer_completed ||
    !completed.status.transaction_verified ||
    completed.transaction?.txid !== txid
  ) {
    throw new PiApiError("Pi Platform APIで決済完了を確認できませんでした。", 502);
  }
  return completed;
}

export function isValidIdentifier(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 200;
}

export function isValidTxid(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{64}$/.test(value);
}
