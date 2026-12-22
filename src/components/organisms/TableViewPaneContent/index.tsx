"use client";

import { useAtomValue } from "jotai";
import { Fragment } from "react";
import { DateLabel } from "@/components/atoms/DateLabel";
import { TableViewPaneContentDocumentBody } from "@/components/organisms/TableViewPaneContent/DocumentBody";
import { TableViewPaneContentProjectsGroupsBody } from "@/components/organisms/TableViewPaneContent/ProjectsGroupsBody";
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
    <table className={cn("target-table table-fixed", isSecrets && "secret")}>
      <caption className="relative mb-5">
        <div className="text-5xl">職務経歴書</div>
        {isSecrets && <div className="text-xl">機密要素あり</div>}
        <div className="absolute right-0 bottom-0 text-sm">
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
  );
}
