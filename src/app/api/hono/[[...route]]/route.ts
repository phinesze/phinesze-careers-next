import { handle } from "@hono/vercel";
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
}

const getValueByPath = (document: CareerHistory, path: CareerHistoryPath) =>
  path.reduce<unknown>(
    (current, key) =>
      (current as Record<string | number, unknown> | undefined)?.[key],
    document,
  );

/**
 *
 */
app.post("/hono/document", async (c) => {
  const body = await c.req.json();
  const { document, documentPath, label } = body as FixDocumentBody;

  const documentContext = getValueByPath(document, documentPath);

  const prompt = [
    `職務経歴書の「${label}」欄に入力する文章を作成してください。`,
    "",
    "## 条件",
    "- 現在の入力内容がある場合は、意味を変えずに読みやすく改善する",
    "- 入力内容と参考情報にない事実（実績・数値・技術名など）を追加しない",
    "- 前置きや説明は付けず、入力欄にそのまま入れられる文章のみを出力する",
    "",
    "",
  ].join("\n");

  return c.json({
    prompt,
    document,
    documentPath,
    documentContext,
    label,
  });
});

export const GET = handle(app);
export const POST = handle(app);
