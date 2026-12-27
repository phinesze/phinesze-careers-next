import AutoFixNormalIcon from "@mui/icons-material/AutoFixNormal";
import SendIcon from "@mui/icons-material/Send";
import { Box, IconButton, Popover, TextField } from "@mui/material";
import { useState } from "react";
import { useLLM } from "@/composables/useLLM";

interface AssistantButtonProps {
  /** 入力欄のid（例: "root_sections_0_label"） */
  id: string;
  /** 入力欄の見出し */
  label: string;
}

/**
 * 入力欄のアシスト機能を開くボタンと、プロンプトの送信内容を入力するポップオーバー
 */
export function AssistantButton(props: AssistantButtonProps) {
  const { sendMessageToLLM } = useLLM();
  // ポップオーバーの表示位置の基準にするボタン（閉じているときはnull）
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  // 入力メッセージ
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleClose = () => setAnchorEl(null);

  /**
   * ポップオーバー内の送信ボタンをクリックした時の処理
   */
  const handleSendClick = async () => {
    // プロパティのパスを取得
    const documentPath = props.id
      .split("_")
      .slice(1) // 先頭の "root" を除く
      .map((key) => (/^\d+$/.test(key) ? Number(key) : key));

    // APIを実行
    setIsSending(true);
    try {
      await sendMessageToLLM({
        label: props.label,
        documentPath,
        message: message.trim(),
      });
      handleClose();
    } catch (err: unknown) {
      console.error("エラーが発生しました:", err);
      alert("送信できませんでした。");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <IconButton
        size="small"
        edge="end"
        aria-label="アシスタント"
        onClick={(e) => {
          setAnchorEl(e.currentTarget);
        }}
      >
        <AutoFixNormalIcon fontSize="small" />
      </IconButton>

      <Popover
        sx={{ width: "100%" }}
        open={anchorEl !== null}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-end", gap: 4, p: 4 }}>
          <TextField
            multiline
            fullWidth
            required
            label="メッセージ"
            type="text"
            value={message}
            slotProps={{
              htmlInput: {
                style: {
                  resize: "vertical",
                },
              },
            }}
            onChange={(e) => setMessage(e.target.value)}
          />
          <IconButton
            className={""}
            size="small"
            edge="end"
            aria-label="送信"
            disabled={isSending || !message.trim()}
            onClick={handleSendClick}
          >
            <SendIcon fontSize="small" />
          </IconButton>
        </Box>
      </Popover>
    </>
  );
}
