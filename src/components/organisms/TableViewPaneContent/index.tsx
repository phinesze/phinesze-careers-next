"use client";

import { useAtomValue } from "jotai";
import { Fragment } from "react";
import { DateLabel } from "@/components/atoms/DateLabel";
import { TableViewPaneContentDocumentBody } from "@/components/organisms/TableViewPaneContent/DocumentBody";
import { TableViewPaneContentProjectsGroupsBody } from "@/components/organisms/TableViewPaneContent/ProjectsGroupsBody";
import { careerHistoryTableId } from "@/composables/useExportCareerHistoryTable";
import {
  careerHistoryAtom,
  isSecretsAtom,
} from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";

/**
 * 「表形式プレビュー」ペインのコンテンツ部分
 */
export function TableViewPaneContent() {
  const { sections: careerHistorySections, updatedAt } =
    useAtomValue(careerHistoryAtom);
  const isSecrets = useAtomValue(isSecretsAtom);

  return (
    <main className="overflow-x-auto p-4 text-[2mm] text-black">
      {/* 「ファイル」→「表形式として書き出す」でこの要素を読み取る */}
      <table
        id={careerHistoryTableId}
        className={cn(
          "target-table w-full table-fixed border-collapse border",
          "[&_:is(td,th)]:border [&_:is(td,th)]:p-[0.25em] ",
          isSecrets && "secret",
        )}
      >
        <caption className="relative mb-5 ">
          <div className="w-full text-center text-[6mm]/none">職務経歴書</div>
          {isSecrets && <div className="text-[1mm]">機密要素あり</div>}
          <div className="absolute right-0 bottom-0 flex text-[2.5mm]/[3.5mm]">
            {updatedAt && <DateLabel value={updatedAt} />} 更新
          </div>
        </caption>
        <colgroup>
          {/* A: 自己PR見出し、プロジェクト番号 */}
          <col className="w-[16mm]" />
          {/* B: 本文 */}
          <col className="w-auto" />
          {/* C: チーム人数・言語・フレームワーク */}
          <col className="w-[50mm]" />
        </colgroup>
        {careerHistorySections.map((section, index) => (
          <Fragment key={index}>
            {section.type === "document" && (
              <TableViewPaneContentDocumentBody
                label={section.label}
                markdownText={section.detail}
              />
            )}
            {section.type === "project-groups" && (
              <TableViewPaneContentProjectsGroupsBody groups={section.groups} />
            )}
          </Fragment>
        ))}
      </table>
    </main>
  );
}
