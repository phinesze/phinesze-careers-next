"use client";

import { useAtomValue } from "jotai";
import { TitledPane } from "@/components/molecules/TitledPane";
import { EditPaneContent } from "@/components/organisms/EditPaneContent";
import { JsonPaneContent } from "@/components/organisms/JsonPaneContent";
import { ViewPaneContent } from "@/components/organisms/ViewPaneContent";
import {
  showEditAtom,
  showPreviewAtom,
  showJsonAtom,
} from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";

export default function IndexPage() {
  const showEdit = useAtomValue(showEditAtom);
  const showJson = useAtomValue(showJsonAtom);
  const showPreview = useAtomValue(showPreviewAtom);
  const showCount =
    (showEdit ? 1 : 0) + (showJson ? 1 : 0) + (showPreview ? 1 : 0);
  return (
    <div
      className={cn("grid h-full ", {
        "grid-cols-2": showCount >= 2,
        "grid-rows-2": showCount >= 3,
      })}
    >
      {
        <TitledPane title="編集" className={cn({ hidden: !showEdit })}>
          <EditPaneContent />
        </TitledPane>
      }
      {
        <TitledPane title="JSON" className={cn({ hidden: !showJson })}>
          <JsonPaneContent />
        </TitledPane>
      }
      {
        <TitledPane
          title="プレビュー"
          className={cn({
            hidden: !showPreview,
            "col-span-2": showCount >= 3,
          })}
        >
          <ViewPaneContent />
        </TitledPane>
      }
    </div>
  );
}
