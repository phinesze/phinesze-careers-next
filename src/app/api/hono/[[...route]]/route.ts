import Anthropic from "@anthropic-ai/sdk";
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
 * メッセージをClaude APIに送信し、生成された文章を返す
 * @param messages - LLMに送信するメッセージの配列
 * @returns 生成された文章（拒否や途中終了で応答が完了しなかった場合はnull）
 */
const requestClaude = async (messages: string[]): Promise<string | null> => {
  // 認証情報は環境変数（ANTHROPIC_API_KEYなど）から読み込まれる
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-6",
    max_tokens: 16000,
    output_config: { effort: "medium" },
    // 安全性の判定で拒否された場合に、サーバー側で代替モデルに切り替える
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    messages: [
      {
        role: "user",
        content: messages.map((text) => ({ type: "text" as const, text })),
      },
    ],
  });

  // 途中で切れた文章や拒否された応答を、修正結果として返さない
  if (response.stop_reason !== "end_turn") {
    console.error("Claude APIの応答が完了しませんでした:", {
      stopReason: response.stop_reason,
      stopDetails: response.stop_details,
    });
    return null;
  }

  return response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("");
};

/**
 * ユーザーのメッセージをもとに、職務経歴書の対象欄の文章をClaudeで修正する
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

  try {
    const text = await requestClaude(messages);
    if (text === null) {
      return c.json({ error: "文章を生成できませんでした。" }, 502);
    }
    return c.json({ message: text });
  } catch (err: unknown) {
    console.error("Claude APIの呼び出しに失敗しました:", err);
  }
});

export const GET = handle(app);
export const POST = handle(app);
