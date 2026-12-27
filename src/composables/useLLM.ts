import { useStore } from "jotai";
import type { FixDocumentBody } from "@/app/api/hono/[[...route]]/route";
import { careerHistoryAtom } from "@/store/useCareerHistoryState";

/** 経歴データ内のプロパティのパス（例: ["sections", 0, "groups", 1, "company"]） */
export type CareerHistoryPath = (string | number)[];

interface PromptTarget {
  /** 入力欄のプロパティのパス */
  documentPath: CareerHistoryPath;
  /** 入力欄の見出し */
  label: string;
  /** メッセージ */
  message: string;
}

/**
 * テキストフィールドのアシスト機能で使用するプロンプトを作成する
 */
export const useLLM = () => {
  // 経歴データの変更ごとに全入力欄が再レンダリングされないよう、購読せず作成時に読み取る
  const store = useStore();

  /**
   * メッセージを送信する
   * @param param0
   * @returns
   */
  const sendMessageToLLM = async ({
    documentPath,
    label,
    message,
  }: PromptTarget) => {
    // 経歴書データを取得
    const document = store.get(careerHistoryAtom);

    await fetch("/api/hono/document", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        document,
        documentPath,
        label,
        message,
      } as FixDocumentBody),
    }).then((response) => {
      console.log("APIを実行", response);
    });
  };

  return { sendMessageToLLM };
};
