import { InputAdornment, TextField } from "@mui/material";
import { WidgetProps } from "@rjsf/utils";
import { useEffect, useState } from "react";
import { AssistantButton } from "@/components/molecules/AssistantButton";

/**
 * フォーカスが外れた時に入力値を更新させるための1行または複数行のテキストフィールドのウィジェット
 */
export function TextFieldWidget(props: WidgetProps) {
  const { onChange, value } = props;
  const [inputValue, setInputValue] = useState(value);

  const isMultiline = (props.options.rows ?? 1) >= 2;

  /**
   * JSON変更時などに入力値を変更させる
   */
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  return (
    <TextField
      value={inputValue}
      multiline={isMultiline}
      onChange={(e) => setInputValue(e.target.value)}
      onBlur={(e) => onChange(e.target.value || undefined)}
      slotProps={{
        htmlInput: {
          style: {
            resize: "vertical",
          },
        },
        input: {
          // 複数行のときは枠の下部を拡張し、入力欄の下にボタンを配置する
          sx: isMultiline ? { flexDirection: "column", pb: 0.5 } : undefined,
          endAdornment: (
            <InputAdornment
              position="end"
              sx={
                isMultiline
                  ? {
                      position: "absolute",
                      // top: "0",
                      bottom: "2px",
                      right: isMultiline ? "24px" : "8px",
                      alignSelf: "flex-end",
                      height: "auto",
                      maxHeight: "none",
                    }
                  : undefined
              }
            >
              <AssistantButton id={props.id} label={props.label} />
            </InputAdornment>
          ),
        },
      }}
      {...props.options}
    />
  );
}
