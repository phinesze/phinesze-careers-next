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
        <th className="p-2">{label}</th>
        {/* B, C: 本文 */}
        <td className="p-4 align-top" colSpan={2}>
          <MarkdownDocument markdownText={markdownText} />
        </td>
      </tr>
    </tbody>
  );
}
