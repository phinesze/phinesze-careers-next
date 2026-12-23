"use strict";

/** 表形式として書き出せるファイル形式 */
export type ExportBookType = "xlsx" | "ods" | "csv";

/** メニューの表示順に並べた書き出し形式の定義 */
export const exportFormats: { bookType: ExportBookType; label: string }[] = [
  { bookType: "xlsx", label: "XLSX" },
  { bookType: "ods", label: "ODS" },
  { bookType: "csv", label: "CSV" },
];

export const useExportCareerHistoryTable = () => {
  /**
   * 「ファイル」→「表形式として書き出す」で形式を選択した時の動作
   * TODO: 書き出し処理は未実装
   */
  const handleExportTable = (bookType: ExportBookType) => {
    alert(`${bookType.toUpperCase()} 形式での書き出しは未実装です。`);
  };

  return {
    exportFormats,
    handleExportTable,
  };
};
