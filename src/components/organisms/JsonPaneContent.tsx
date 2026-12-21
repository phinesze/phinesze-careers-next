"use client";

import { RJSFSchema } from "@rjsf/utils";
import { customizeValidator } from "@rjsf/validator-ajv8";
import { useAtom, useSetAtom } from "jotai";
import { JsonEditor } from "json-edit-react";
import careerHistorySchema from "@/schemas/CareerHistory.schema.json";
import {
  careerHistoryAtom,
  isChangedAtom,
} from "@/store/useCareerHistoryState";
import { CareerHistory } from "@/types/CareerHistory";

const validator = customizeValidator<CareerHistory>();

/**
 * 「JSON」ペインのコンテンツ部分
 */
export function JsonPaneContent() {
  const [careerHistory, setCareerHistory] = useAtom(careerHistoryAtom);
  const setIsChanged = useSetAtom(isChangedAtom);

  return (
    <div className="m-5 max-w-300 not-print:pt-[8mm]">
      <JsonEditor
        data={careerHistory}
        setData={(data) => {
          // データを変更したら必ず「変更あり」にする
          setCareerHistory(data as CareerHistory);
          setIsChanged(true);
        }}
        rootName="careerHistory"
        collapse={2}
        maxWidth="100%"
        onUpdate={({ newData }) => {
          // 変更後のデータ全体をスキーマで検証する
          const { errors } = validator.validateFormData(
            newData,
            careerHistorySchema as RJSFSchema,
          );
          if (errors.length > 0) {
            // 最初のエラーを表示して変更を取り消す
            return { error: errors[0].stack };
          }
        }}
        showErrorMessages
        allowAdd={false}
      />
    </div>
  );
}
