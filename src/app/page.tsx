"use client";

import { useAtomValue } from "jotai";
import { TitledPane } from "@/components/molecules/TitledPane";
import { EditPaneContent } from "@/components/organisms/EditPaneContent";
import { JsonPaneContent } from "@/components/organisms/JsonPaneContent";
import { TableViewPaneContent } from "@/components/organisms/TableViewPaneContent";
import { ViewPaneContent } from "@/components/organisms/ViewPaneContent";
import { Pane, showPanesAtom } from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";
import type { ReactNode } from "react";

/**
 * 表示順に並べたペインの定義
 */
const paneDefinitions: { pane: Pane; title: string; content: ReactNode }[] = [
  { pane: "edit", title: "編集", content: <EditPaneContent /> },
  { pane: "json", title: "JSON", content: <JsonPaneContent /> },
  { pane: "preview", title: "プレビュー", content: <ViewPaneContent /> },
  {
    pane: "tablePreview",
    title: "表形式プレビュー",
    content: <TableViewPaneContent />,
  },
];

export default function IndexPage() {
  const showPanes = useAtomValue(showPanesAtom);
  // 表示中のペインのうち、最後に並ぶもの（3つ表示のときに横2列分を占める）
  const lastShownPane = paneDefinitions
    .map(({ pane }) => pane)
    .filter((pane) => showPanes.includes(pane))
    .at(-1);

  return (
    <div
      className={cn("grid h-full", {
        "grid-cols-2": showPanes.length >= 2,
        "grid-rows-2": showPanes.length >= 3,
      })}
    >
      {paneDefinitions.map(({ pane, title, content }) => (
        // 非表示のペインも状態を保つためにマウントしたまま隠す
        <TitledPane
          key={pane}
          title={title}
          className={cn({
            hidden: !showPanes.includes(pane),
            "col-span-2": showPanes.length === 3 && pane === lastShownPane,
          })}
        >
          {content}
        </TitledPane>
      ))}
    </div>
  );
}
