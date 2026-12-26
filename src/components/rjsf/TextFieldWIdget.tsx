import AutoFixNormalIcon from "@mui/icons-material/AutoFixNormal";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import { WidgetProps } from "@rjsf/utils";
import { useEffect, useState } from "react";
import { usePrompt } from "@/composables/usePrompt";

/**
 * フォーカスが外れた時に入力値を更新させるための1行または複数行のテキストフィールドのウィジェット
 */
export function TextFieldWidget(props: WidgetProps) {
  const { onChange, value } = props;
  const { sendPrompt } = usePrompt();
  const [inputValue, setInputValue] = useState(value);

  const isMultiline = (props.options.rows ?? 1) >= 2;

  /**
   * JSON変更時などに入力値を変更させる
   */
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  /**
   * 入力欄内のボタンをクリックした時の処理
   */
  const handleButtonClick = async () => {
    // プロパティのパスを取得
    const documentPath = props.id
      .split("_")
      .slice(1) // 先頭の "root" を除く
      .map((key) => (/^\d+$/.test(key) ? Number(key) : key));

    // APIを実行 // TODO　別のところに移動する
    await sendPrompt({ documentPath, label: props.label });
  };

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
              <IconButton
                size="small"
                edge="end"
                aria-label="その他の操作"
                onClick={handleButtonClick}
              >
                <AutoFixNormalIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      {...props.options}
    />
  );
}
