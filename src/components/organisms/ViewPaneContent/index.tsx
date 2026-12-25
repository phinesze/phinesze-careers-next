"use client";

import { useAtomValue } from "jotai";
import { Fragment } from "react";
import { DateLabel } from "@/components/atoms/DateLabel";
import { TableViewContent } from "@/components/organisms/TableViewContent";
import { ViewPaneContentDocumentBody } from "@/components/organisms/ViewPaneContent/DocumentBody";
import { ViewPaneContentProjectsGroupsBody } from "@/components/organisms/ViewPaneContent/ProjectsGroupsBody";
import {
  careerHistoryAtom,
  currentFileHandleAtom,
  isSecretsAtom,
} from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";

/**
 * 「プレビュー」ペインのコンテンツ部分
 */
export function ViewPaneContent() {
  const { sections: careerHistorySections, updatedAt } =
    useAtomValue(careerHistoryAtom);
  const isSecrets = useAtomValue(isSecretsAtom);
  const currentFileHandle = useAtomValue(currentFileHandleAtom);

  return (
    <main className="min-h-[297mm] w-[210mm] bg-white p-[5mm] text-[2mm] text-black">
      <title>
        {`${currentFileHandle?.name || "新規ファイル"} - 職務経歴書作成編集ツール`}
      </title>
      <section className="relative mb-[2.5mm]">
        <div className="text-center text-[6mm]/none">職務経歴書</div>
        {isSecrets && (
          <div className="absolute bottom-0 left-0 flex-1 text-[2.5mm]/[3.5mm]">
            機密要素あり
          </div>
        )}
        {updatedAt && (
          <div className="absolute right-0 bottom-0 flex text-[2.5mm]/[3.5mm]">
            <DateLabel value={updatedAt} />
            更新
          </div>
        )}
      </section>
      {careerHistorySections.length > 0 && (
        <section className={cn("border-2", isSecrets && "bg-orange-100")}>
          {careerHistorySections.map((section, index) => (
            <Fragment key={index}>
              {section.type === "document" && (
                <ViewPaneContentDocumentBody
                  label={section.label}
                  markdownText={section.detail}
                />
              )}
              {section.type === "project-groups" && (
                <ViewPaneContentProjectsGroupsBody groups={section.groups} />
              )}
            </Fragment>
          ))}
        </section>
      )}
      {!careerHistorySections.length && (
        <div className="mt-[4mm] text-center text-[3.75mm]/[4.5mm]">
          「ファイル」→「開く」からファイルを選択してください
        </div>
      )}
      <div className={cn("hidden")}>
        <TableViewContent />
      </div>
    </main>
  );
}
