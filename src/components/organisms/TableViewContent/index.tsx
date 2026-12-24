"use client";

import { useAtomValue } from "jotai";
import { Fragment } from "react";
import { DateLabel } from "@/components/atoms/DateLabel";
import { TableViewContentDocumentBody } from "@/components/organisms/TableViewContent/DocumentBody";
import { TableViewContentProjectsGroupsBody } from "@/components/organisms/TableViewContent/ProjectsGroupsBody";
import { careerHistoryTableId } from "@/composables/useExportCareerHistoryTable";
import {
  careerHistoryAtom,
  isSecretsAtom,
} from "@/store/useCareerHistoryState";
import { cn } from "@/utils/cn";

/**
 * 表形式プレビューのコンテンツ部分
 */
export function TableViewContent() {
  const { sections: careerHistorySections, updatedAt } =
    useAtomValue(careerHistoryAtom);
  const isSecrets = useAtomValue(isSecretsAtom);

  return (
    <main className="absolute top-[100%] left-0 h-full w-full overflow-x-auto p-4 ">
      {/* Caribri 11pxはExcelのデフォルトフォントであるためこちらで指定する */}
      <table
        id={careerHistoryTableId}
        className={cn(
          "target-table table-fixed border-collapse border font-[Calibri] text-[11pt] text-black",
          "[&_:is(td,th)]:border [&_:is(td,th)]:p-[0.25em] ",
          isSecrets && "secret",
        )}
      >
        <tbody className="relative mb-5 ">
          <tr>
            <th className="text-center text-[16pt]" colSpan={3}>
              職務経歴書
              {isSecrets && <div className="text-[1mm]">機密要素あり</div>}
            </th>
          </tr>
          <tr>
            <td className="text-right" colSpan={3}>
              {updatedAt && <DateLabel value={updatedAt} />} 更新
            </td>
          </tr>
        </tbody>
        <colgroup>
          {/* A: 自己PR見出し、プロジェクト番号 */}
          <col data-xlsx-width="10" className="w-[calc(10*7px)]" />
          {/* B: 本文 */}
          <col data-xlsx-width="160" className="w-[calc(160*7px)]" />
          {/* C: チーム人数・言語・フレームワーク */}
          <col data-xlsx-width="25" className="w-[calc(25*7px)]" />
        </colgroup>
        {careerHistorySections.map((section, index) => (
          <Fragment key={index}>
            {section.type === "document" && (
              <TableViewContentDocumentBody
                label={section.label}
                markdownText={section.detail}
              />
            )}
            {section.type === "project-groups" && (
              <TableViewContentProjectsGroupsBody groups={section.groups} />
            )}
          </Fragment>
        ))}
      </table>
    </main>
  );
}
