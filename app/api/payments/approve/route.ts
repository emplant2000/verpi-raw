import { NextResponse } from "next/server";
import { approvePayment, isValidIdentifier, PiApiError } from "@/lib/pi-platform";

export async function POST(request: Request) {
  let body: { paymentId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }
  if (!isValidIdentifier(body.paymentId)) {
    return NextResponse.json({ error: "決済IDが不正です。" }, { status: 400 });
  }

  try {
    const payment = await approvePayment(body.paymentId);
    return NextResponse.json({ approved: payment.status.developer_approved });
  } catch (error) {
    const status = error instanceof PiApiError ? error.status : 502;
    const message =
      error instanceof PiApiError ? error.message : "Pi決済の承認に失敗しました。";
    return NextResponse.json({ error: message }, { status });
  }
}
