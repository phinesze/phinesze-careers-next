"use client";

import { MarkdownDocument } from "@/components/atoms/MarkdownDocument";

type Props = {
  label?: string;
  markdownText?: string;
};

/**
 * 「表形式プレビュー」ペインのドキュメントセクションの部分
 */
export function TableViewPaneContentDocumentBody({
  label,
  markdownText,
}: Props) {
  return (
    <tbody>
      <tr>
        {/* A: タイトル */}
        <th className="bg-gray-300">{label}</th>
        {/* B, C: 本文 */}
        <td className="bg-white align-top" colSpan={2}>
          <MarkdownDocument markdownText={markdownText} />
        </td>
      </tr>
    </tbody>
  );
}
