"use strict";

import { colord, extend } from "colord";
import labPlugin from "colord/plugins/lab";
extend([labPlugin]);

/** 表形式として書き出せるファイル形式 */
export type ExportBookType = "xlsx" | "ods" | "csv";

/** メニューの表示順に並べた書き出し形式の定義 */
export const exportFormats: { bookType: ExportBookType; label: string }[] = [
  { bookType: "xlsx", label: "XLSX" },
  { bookType: "ods", label: "ODS" },
  { bookType: "csv", label: "CSV" },
];

/** 書き出し対象のテーブル（表形式プレビュー）の id */
export const careerHistoryTableId = "career-history-table";

/** 書き出すファイル名（拡張子を除く） */
// const fileBaseName = "careerHistory";

/** シート名 */
const sheetName = "職務経歴書";

export const useExportCareerHistoryTable = () => {
  /**
   * 表形式プレビューの <table> を読み取り、xlsx ファイルとしてダウンロードさせる。
   */
  const exportXlsx = async () => {
    const table = document.getElementById(careerHistoryTableId);
    if (!(table instanceof HTMLTableElement)) {
      alert("表形式プレビューの表が見つかりません。");
      return;
    }

    // ExcelJS は大きいので、書き出すときに読み込む
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    // 最初の 3 列の幅を指定する
    worksheet.columns = [{ width: 20 }, { width: 500 }, { width: 60 }];

    // 2. DOMのtableから全行(tr)を取得してデータを追加
    const rows = table.querySelectorAll("tr");
    rows.forEach((tr, rowIndex) => {
      const cells = tr.querySelectorAll<HTMLTableCellElement>("th, td");
      // innerText は <br> やブロック要素の区切りを改行として残すので、セル内の改行を保てる
      const rowData = Array.from(cells).map((cell) => cell.innerText.trim());

      // th, td要素のスタイルを取得して、ExcelJSのセルに反映する
      const HTMLThTdList = tr.querySelectorAll("th,td");

      rowData.forEach((_, index) => {
        const worksheetCell = worksheet.getCell(rowIndex + 1, index + 1);
        worksheetCell.value = rowData[index];

        // th, td要素の背景色を取得して、ExcelJSのセルに反映する
        const thTd = HTMLThTdList[index] as HTMLTableCellElement | undefined;

        if (thTd) {
          const computedArgb = colord(getComputedStyle(thTd!).backgroundColor)
            .toHex()
            .replace("#", "")
            .toUpperCase();

          worksheetCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: computedArgb },
          };
        }
      });
    });

    // 3. バッファに書き出してブラウザでダウンロード
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "careerHistory.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  /**
   * 「ファイル」→「表形式として書き出す」で形式を選択した時の動作
   */
  const handleExportTable = async (bookType: ExportBookType) => {
    switch (bookType) {
      case "xlsx":
        await exportXlsx();
        return;
      default:
        // TODO: ODS・CSV の書き出しは未実装
        alert(`${bookType.toUpperCase()} 形式での書き出しは未実装です。`);
    }
  };

  return {
    exportFormats,
    handleExportTable,
  };
};
