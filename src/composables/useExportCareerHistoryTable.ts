"use strict";

import { colord, extend } from "colord";
import labPlugin from "colord/plugins/lab";
import { Alignment, Cell, Worksheet } from "exceljs";
extend([labPlugin]);

/** 表形式として書き出せるファイル形式 */
export type ExportBookType = "xlsx" | "ods" | "csv";

/** メニューの表示順に並べた書き出し形式の定義 */
export const exportFormats: { bookType: ExportBookType; label: string }[] = [
  { bookType: "xlsx", label: "XLSX" },
  // { bookType: "ods", label: "ODS" },
  // { bookType: "csv", label: "CSV" },
];

/** 書き出し対象のテーブル（表形式プレビュー）の id */
export const careerHistoryTableId = "career-history-table";

/** 書き出すファイル名（拡張子を除く） */
// const fileBaseName = "careerHistory";

/** シート名 */
const sheetName = "職務経歴書";

/**
 * ピクセル単位の幅をExcelの列幅に変換する
 * Excelの列幅は、1単位=7pxで計算する（ExcelのデフォルトフォントであるCalibri 11pxを想定）
 * @param px - ピクセル単位の幅
 * @returns Excelの列幅
 */
const pixelToExcelWidth = (px: number) => {
  return px / 7;
};

/**
 * ピクセル単位のフォントサイズをpt単位に変換する（1px = 0.75pt）
 * 計算値の端数で 10.99995 のような値にならないよう、0.5pt単位に丸める
 * @param px - ピクセル単位のフォントサイズ
 * @returns pt単位のフォントサイズ
 */
const pixelToFontSizePt = (px: number) => {
  return Math.round(px * 0.75 * 2) / 2;
};

/**
 * CSSのtext-alignの計算値を、ExcelJSのhorizontalに変換する
 * @param textAlign - getComputedStyleで取得したtext-align
 * @param direction - getComputedStyleで取得したdirection（start / endの解決に使う）
 * @returns ExcelJSのhorizontal
 */
const textAlignToExcelHorizontal = (
  textAlign: string,
  direction: string,
): Alignment["horizontal"] => {
  const isRtl = direction === "rtl";
  // -webkit-center、-internal-center などの接頭辞を取り除く
  switch (textAlign.replace(/^-(webkit|moz|internal)-/, "")) {
    case "left":
      return "left";
    case "center":
      return "center";
    case "right":
      return "right";
    case "justify":
      return "justify";
    case "end":
      return isRtl ? "left" : "right";
    default: // start など
      return isRtl ? "right" : "left";
  }
};

/**
 * CSSのvertical-alignの計算値を、ExcelJSのverticalに変換する
 * @param verticalAlign - getComputedStyleで取得したvertical-align
 * @returns ExcelJSのvertical
 */
const verticalAlignToExcelVertical = (
  verticalAlign: string,
): Alignment["vertical"] => {
  switch (verticalAlign) {
    case "middle":
      return "middle";
    case "bottom":
      return "bottom";
    default: // top のほか、表のセルではbaseline扱いになる値（sub、text-top、長さなど）
      return "top";
  }
};

/**
 * マージを再設定する
 */
function expandMerge(sheetCell: Cell, worksheet: Worksheet, expandRow: number) {
  const top = Number(sheetCell.master.row);
  const left = Number(sheetCell.master.col);
  const bottom = Number(sheetCell.row);
  const right = Number(sheetCell.col);
  worksheet.unMergeCells(top, left, bottom, right);
  worksheet.mergeCells(top, left, bottom + expandRow, right);
}

/**
 * <td>, <th>のテーブルセル要素の背景色などのスタイルを取得して、ExcelJSのセルに反映する（argb は AARRGGBB 形式）
 * @param cellElement
 * @param sheetCell
 */
function addElementStyleToSheetCell(
  cellElement: HTMLTableCellElement,
  sheetCell: Cell,
) {
  const computedStyle = getComputedStyle(cellElement);

  sheetCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: {
      argb: colord(computedStyle.backgroundColor)
        .toHex()
        .replace("#", "")
        .toUpperCase(),
    },
  };

  // フォントサイズをCSSの計算値（px）からptに変換して反映する（nameを省略するとフォント名が未指定になるため、表と同じCalibriを指定する）
  sheetCell.font = {
    size: pixelToFontSizePt(parseFloat(computedStyle.fontSize)),
  };

  // 横・縦方向の揃えをCSSから反映し、セル内のテキストを折り返す
  sheetCell.alignment = {
    horizontal: textAlignToExcelHorizontal(
      computedStyle.textAlign,
      computedStyle.direction,
    ),
    vertical: verticalAlignToExcelVertical(computedStyle.verticalAlign),
    wrapText: true,
  };
}

const MAX_EXCEL_HEIGHT_PT = 409; // Excelの行の高さの最大値（pt単位）

export const useExportCareerHistoryTable = () => {
  /**
   * 表形式プレビューの <table> を読み取り、xlsx ファイルとしてダウンロードさせる。
   */
  const exportXlsx = async () => {
    // <table> 要素を取得する
    const tableElement = document.getElementById(careerHistoryTableId);
    if (!(tableElement instanceof HTMLTableElement)) {
      alert("表形式プレビューの表が見つかりません。");
      return;
    }
    // 各列の幅を <col> の 幅から指定（Excelのファイル全体の設定のデフォルトであるCalibri 11pxを想定して1単位=7pxとする）
    const cols = tableElement.querySelectorAll("col");
    // 表の列数（<col> の数）
    const columnCount = cols.length;

    // ExcelJS は大きいので、書き出すときに読み込む
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    // ExcelJSシートの各列の幅を設定する
    worksheet.columns = Array.from(cols, (colElement) => ({
      width: pixelToExcelWidth(parseFloat(getComputedStyle(colElement).width)),
    }));

    // ExcelJS用のセルの行・列番号。ExcelJSのセルは1始まりなので、sheetCol, sheetRowを1始まりにする
    let sheetRow = 1;
    let sheetCol = 1;

    // <table> 内の各行を処理する
    tableElement.querySelectorAll("tr").forEach((rowElement) => {
      sheetCol = 1;
      // 行の高さをpt単位で取得する
      const rowHeightPt =
        parseFloat(getComputedStyle(rowElement).height) * 0.75;

      // Excelの行の高さの最大値を超える場合は、分割して書き出す
      let expandedRowSpan = 0;

      // Excelの行の高さの最大値を超える場合は、分割して書き出す
      if (rowHeightPt > MAX_EXCEL_HEIGHT_PT) {
        expandedRowSpan = Math.ceil(rowHeightPt / MAX_EXCEL_HEIGHT_PT) - 1;

        // 分割した行の高さを設定する
        const dividedHeightPt = Math.ceil(rowHeightPt / (expandedRowSpan + 1));
        for (let i = 0; i <= expandedRowSpan; i++) {
          worksheet.getRow(sheetRow + i).height = dividedHeightPt;
        }
      } else {
        // 行の高さを設定する
        worksheet.getRow(sheetRow).height = rowHeightPt;
      }

      // <tr> 内の各行を処理する
      rowElement
        .querySelectorAll<HTMLTableCellElement>("th, td")
        .forEach((cellElement) => {
          // <td>, <th>のテーブルセル要素のcolspan、rowspanを取得する
          const colSpan = Math.max(cellElement.colSpan, 1);
          const rowSpan = Math.max(cellElement.rowSpan, 1);
          const addedRowSpan = rowSpan + expandedRowSpan;

          // すでにセルが結合されていた場合はそのセルを飛ばす
          let sheetCell = worksheet.getCell(sheetRow, sheetCol);
          while (sheetCell.isMerged) {
            // mergeを再設定する
            if (expandedRowSpan > 0) {
              expandMerge(sheetCell, worksheet, expandedRowSpan);
            }
            if (sheetCol <= columnCount) {
              sheetCol++;
            } else {
              sheetRow++;
              sheetCol = 1;
            }

            sheetCell = worksheet.getCell(sheetRow, sheetCol);
          }

          // セルの値を設定する
          sheetCell.value = cellElement.innerText.trim();

          // colspan または rowspan が 1 より大きい場合はセルを結合する
          if (colSpan > 1 || addedRowSpan > 1) {
            worksheet.mergeCells(
              sheetRow,
              sheetCol,
              sheetRow + addedRowSpan - 1,
              sheetCol + colSpan - 1,
            );
          }

          // テーブルセル要素のスタイルをExcelJSのセルに反映する
          addElementStyleToSheetCell(cellElement, sheetCell);

          // // 縦方向は中央揃えにし、セル内のテキストを折り返す
          // sheetCell.alignment = { vertical: "middle", wrapText: true };

          sheetCol += colSpan;
        });
      sheetRow += 1 + expandedRowSpan;
    });

    // バッファに書き出してブラウザでダウンロード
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
