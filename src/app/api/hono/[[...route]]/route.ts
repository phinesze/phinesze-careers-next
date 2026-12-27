import { handle } from "@hono/vercel";
import { isNumber } from "@mui/x-data-grid/internals";
import { Hono } from "hono";
import { CareerHistory } from "@/types/CareerHistory";

const app = new Hono().basePath("/api");

// ビルド時に静的化させず、リクエストごとに実行する
export const dynamic = "force-dynamic";

/** 経歴データ内のプロパティのパス（例: ["sections", 0, "groups", 1, "company"]） */
export type CareerHistoryPath = (string | number)[];

export interface FixDocumentBody {
  document: CareerHistory;
  documentPath: CareerHistoryPath;
  label: string;
  message: string;
}

/**
 * TODO 任意のメッセージをGPTで処理をする
 */
app.post("/hono/document", async (c) => {
  const body = await c.req.json();
  const { document, documentPath, label, message } = body as FixDocumentBody;

  // パスをstring形式にする
  const documentPathStr = documentPath
    .map((p) => (isNumber(p) ? `[${p}]` : p))
    .join(".")
    .replaceAll(".[", "[");

  // LLMに送信するメッセージの配列を作成する
  const messages = [
    // 最初の固定プロンプト
    `2番目メッセージを参考にして職務経歴書の「${label}」欄に入力する文章の修正を行なって出力してください。\n` +
      `- 3番目の値は職務経歴書データ全体(JSON形式)\n` +
      `- 4番目の値はデータのうち変更対象のパス\n`,

    // ユーザー側で送信したメッセージ
    message,
    // 職務経歴書データ全体(JSON形式)
    JSON.stringify(document),
    // 職務経歴書データのうち変更対象のパス
    documentPathStr,
  ];

  // TODO messagesを変数としてLLMに送信する

  return c.json({ message: messages });
});

export const GET = handle(app);
export const POST = handle(app);
