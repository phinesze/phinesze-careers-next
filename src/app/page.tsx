"use client";

import { useAtomValue } from "jotai";
import { TitledPane } from "@/components/molecules/TitledPane";
import { EditPaneContent } from "@/components/organisms/EditPaneContent";
import { JsonPaneContent } from "@/components/organisms/JsonPaneContent";
import { ViewPaneContent } from "@/components/organisms/ViewPaneContent";
import { showPanesAtom } from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";

export default function IndexPage() {
  const showPanes = useAtomValue(showPanesAtom);
  return (
    <div
      className={cn("grid h-full ", {
        "grid-cols-2": showPanes.length >= 2,
        "grid-rows-2": showPanes.length >= 3,
      })}
    >
      {
        <TitledPane
          title="編集"
          className={cn({ hidden: !showPanes.includes("edit") })}
        >
          <EditPaneContent />
        </TitledPane>
      }
      {
        <TitledPane
          title="JSON"
          className={cn({ hidden: !showPanes.includes("json") })}
        >
          <JsonPaneContent />
        </TitledPane>
      }
      {
        <TitledPane
          title="プレビュー"
          className={cn({
            hidden: !showPanes.includes("preview"),
            "col-span-2": showPanes.length >= 3,
          })}
        >
          <ViewPaneContent />
        </TitledPane>
      }
    </div>
  );
}
