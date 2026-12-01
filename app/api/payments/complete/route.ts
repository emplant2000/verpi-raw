import { NextResponse } from "next/server";
import {
  completePayment,
  isValidIdentifier,
  isValidTxid,
  PiApiError,
} from "@/lib/pi-platform";

export async function POST(request: Request) {
  let body: { paymentId?: unknown; txid?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }
  if (!isValidIdentifier(body.paymentId) || !isValidTxid(body.txid)) {
    return NextResponse.json({ error: "決済IDまたはトランザクションIDが不正です。" }, { status: 400 });
  }

  try {
    const payment = await completePayment(body.paymentId, body.txid);
    return NextResponse.json({
      completed: payment.status.developer_completed,
      txid: payment.transaction?.txid,
    });
  } catch (error) {
    const status = error instanceof PiApiError ? error.status : 502;
    const message =
      error instanceof PiApiError ? error.message : "Pi決済の完了に失敗しました。";
    return NextResponse.json({ error: message }, { status });
  }
}
