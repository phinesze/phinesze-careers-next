"use client";

import { useAtomValue } from "jotai";
import { Fragment } from "react";
import { MarkdownDocument } from "@/components/atoms/MarkdownDocument";
import { IntervalDateLabel } from "@/components/molecules/IntervalDateLabel";
import { ProjectEnvironmentList } from "@/components/molecules/ProjectEnvironmentList";
import { ProjectTeamNumberList } from "@/components/molecules/ProjectTeamNumberList";
import { isSecretsAtom } from "@/store/useCareerHistoryState";
import { ProjectGroup } from "@/types/ProjectGroup";

type Props = {
  groups: ProjectGroup[];
};

/**
 * 「表形式プレビュー」ペインのプロジェクトグループの部分
 */
export function TableViewPaneContentProjectsGroupsBody({ groups }: Props) {
  const isSecrets = useAtomValue(isSecretsAtom);
  let projectIndex = 0;
  return (
    <>
      {groups?.map((group, groupIndex) => (
        <Fragment key={groupIndex}>
          <tbody className="break-after-avoid">
            {/* ヘッダー1行目: 会社名 */}
            <tr>
              {/* 1A: 会社名 */}
              <td
                className="border-t-[3px] bg-blue-100 pl-2 font-bold"
                colSpan={3}
              >
                {isSecrets
                  ? (group.company ?? group.companyAlias)
                  : group.companyAlias}
              </td>
            </tr>
          </tbody>
          {group.projects.map((project, index) => {
            projectIndex++;
            return (
              <tbody key={index} className="career-row break-inside-avoid">
                {/* 1行目: タイトル（チーム人数を除く） */}
                <tr>
                  {/* 1A: プロジェクト番号 */}
                  <td className="bg-lime-300 text-center" rowSpan={2}>
                    #{projectIndex}
                    {project.times && (
                      <IntervalDateLabel value={project.times} />
                    )}
                  </td>
                  {/* 1B: 本文タイトル */}
                  <td className="bg-cyan-100 p-2 font-bold">{project.title}</td>
                  {/* 1C: チーム人数・言語・フレームワークタイトル */}
                  <th className="p-2">チーム人数・言語・フレームワーク</th>
                </tr>
                {/* 2行目: 文章部分（チーム人数を除く） */}
                <tr>
                  {/* 2B: 本文 */}
                  <td className="align-top">
                    <MarkdownDocument markdownText={project.detail} />
                    {/* 機密表示モードの本文 */}
                    {isSecrets && project.secretDetail && (
                      <MarkdownDocument
                        className="mt-2 text-gray-600 italic"
                        markdownText={project.secretDetail}
                      />
                    )}
                  </td>
                  {/* 2C: チーム人数・言語・フレームワーク */}
                  <td className="align-top">
                    {/* チーム人数 */}
                    {project.teams && (
                      <>
                        <div className="text-xl font-bold">チーム人数</div>
                        <ProjectTeamNumberList teams={project.teams} />
                      </>
                    )}
                    {/* 言語・フレームワーク */}
                    <div className="text-xl font-bold">
                      言語・フレームワーク
                    </div>
                    {project.environments && (
                      <ProjectEnvironmentList
                        environments={project.environments}
                      />
                    )}
                  </td>
                </tr>
              </tbody>
            );
          })}
        </Fragment>
      ))}
    </>
  );
}
