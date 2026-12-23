"use client";

import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CheckIcon from "@mui/icons-material/Check";
import DataObjectIcon from "@mui/icons-material/DataObject";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PreviewIcon from "@mui/icons-material/Preview";
import TableViewIcon from "@mui/icons-material/TableView";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Button, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { useAtom } from "jotai";
import { useState } from "react";
import { Pane, showPanesAtom } from "@/store/useCareerHistoryState";

/**
 * 「表示」メニュー。
 */
export function ViewMenu() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showPanes, setShowPanes] = useAtom(showPanesAtom);

  /**
   * 指定したペインの表示・非表示を切り替える。
   */
  const togglePane = (pane: Pane) => {
    // ペイン名の配列を更新する。含まれている場合は削除し、含まれていない場合は追加する。
    setShowPanes((currentPanes) =>
      currentPanes.includes(pane)
        ? currentPanes.filter((p) => p !== pane)
        : [...currentPanes, pane],
    );
  };

  const openMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  return (
    <>
      <Button
        color="inherit"
        onClick={openMenu}
        startIcon={<VisibilityIcon />}
        endIcon={<ArrowDropDownIcon />}
        sx={{
          padding: "0 8px",
          backgroundColor: "transparent",
        }}
      >
        表示
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={!!anchorEl}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => togglePane("edit")}>
          <ListItemIcon>
            <EditNoteIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">編集</span>
          {showPanes.includes("edit") && (
            <CheckIcon fontSize="small" className="ml-2" />
          )}
        </MenuItem>

        <MenuItem onClick={() => togglePane("json")}>
          <ListItemIcon>
            <DataObjectIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">JSON</span>
          {showPanes.includes("json") && (
            <CheckIcon fontSize="small" className="ml-2" />
          )}
        </MenuItem>

        <MenuItem onClick={() => togglePane("preview")}>
          <ListItemIcon>
            <PreviewIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">プレビュー</span>
          {showPanes.includes("preview") && (
            <CheckIcon fontSize="small" className="ml-2" />
          )}
        </MenuItem>

        <MenuItem onClick={() => togglePane("tablePreview")}>
          <ListItemIcon>
            <TableViewIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">表形式プレビュー</span>
          {showPanes.includes("tablePreview") && (
            <CheckIcon fontSize="small" className="ml-2" />
          )}
        </MenuItem>
      </Menu>
    </>
  );
}
