import { NextResponse } from "next/server";
import { PiApiError, verifyAccessToken } from "@/lib/pi-platform";

export async function POST(request: Request) {
  let body: { accessToken?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }

  if (
    typeof body.accessToken !== "string" ||
    body.accessToken.length === 0 ||
    body.accessToken.length > 4096
  ) {
    return NextResponse.json({ error: "Piアクセストークンが必要です。" }, { status: 400 });
  }

  try {
    return NextResponse.json(await verifyAccessToken(body.accessToken));
  } catch (error) {
    const status = error instanceof PiApiError ? error.status : 502;
    const message =
      error instanceof PiApiError ? error.message : "Piアカウントの検証に失敗しました。";
    return NextResponse.json({ error: message }, { status });
  }
}
