import { handle } from "@hono/vercel";
import { Hono } from "hono";

const app = new Hono().basePath("/api");

// ビルド時に静的化させず、リクエストごとに実行する
export const dynamic = "force-dynamic";

app.get("/hono/hello", (c) => {
  return c.json({ message: "api/hono/hello" });
});

export const GET = handle(app);
export const POST = handle(app);
