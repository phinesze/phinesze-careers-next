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
    const tableElement = document.getElementById(careerHistoryTableId);
    if (!(tableElement instanceof HTMLTableElement)) {
      alert("表形式プレビューの表が見つかりません。");
      return;
    }

    // ExcelJS は大きいので、書き出すときに読み込む
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    // 各列の幅を <col> の data-xlsx-width から指定（未指定の場合は ExcelJS のデフォルト幅）
    // 現状では自動で幅を計算することは見実装
    worksheet.columns = Array.from(
      tableElement.querySelectorAll("col"),
      (colElement) => ({
        width: Number(colElement.dataset.xlsxWidth) || undefined,
      }),
    );

    // <table> 内の各行を処理する
    tableElement.querySelectorAll("tr").forEach((rowElement, rowIndex) => {
      // ExcelJS用のセルの行・列番号
      // ExcelJsのセルは1始まりなので、sheetX, sheetYを1始まりにする
      let sheetCol = 1;
      const sheetRow = rowIndex + 1;

      // 行の高さをpt単位で取得する
      const rowHeightPt =
        parseFloat(getComputedStyle(rowElement).height) * 0.75;
      // 行の高さを設定する
      worksheet.getRow(sheetRow).height = rowHeightPt;

      rowElement
        .querySelectorAll<HTMLTableCellElement>("th, td")
        .forEach((cellElement) => {
          // テーブルセルのcolspan、rowspanを取得する
          const colSpan = Math.max(cellElement.colSpan, 1);
          const rowSpan = Math.max(cellElement.rowSpan, 1);

          // すでにセルが結合されていた場合はそのセルを飛ばす
          let sheetCell = worksheet.getCell(sheetRow, sheetCol);
          while (sheetCell.isMerged) {
            sheetCol++;
            sheetCell = worksheet.getCell(sheetRow, sheetCol);
          }

          // セルの値を設定する
          sheetCell.value = cellElement.innerText.trim();

          // colspan または rowspan が 1 より大きい場合はセルを結合する
          if (colSpan > 1 || rowSpan > 1) {
            worksheet.mergeCells(
              sheetRow,
              sheetCol,
              sheetRow + rowSpan - 1,
              sheetCol + colSpan - 1,
            );
          }

          // th, td要素の背景色を取得して、ExcelJSのセルに反映する（argb は AARRGGBB 形式）
          const argb = colord(getComputedStyle(cellElement).backgroundColor)
            .toHex()
            .replace("#", "")
            .toUpperCase();

          sheetCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb },
          };

          // 縦方向は中央揃えにし、セル内のテキストを折り返す
          sheetCell.alignment = { vertical: "middle", wrapText: true };

          sheetCol += colSpan;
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
