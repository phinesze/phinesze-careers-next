import { NextResponse } from "next/server";

// ビルド時に静的化させず、リクエストごとに実行する
export const dynamic = "force-dynamic";

/** 稼働確認用のエンドポイント（GET /api/health） */
export function GET() {
  return NextResponse.json({ status: "ok" });
}
