"use client";

import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CheckIcon from "@mui/icons-material/Check";
import DataObjectIcon from "@mui/icons-material/DataObject";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PreviewIcon from "@mui/icons-material/Preview";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Button, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { useAtom } from "jotai";
import { useState } from "react";
import {
  showEditAtom,
  showJsonAtom,
  showPreviewAtom,
} from "@/store/useCareerHistoryState";

/**
 * 「表示」メニュー。
 */
export function ViewMenu() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showEdit, setShowEdit] = useAtom(showEditAtom);
  const [showJson, setShowJson] = useAtom(showJsonAtom);
  const [showPreview, setShowPreview] = useAtom(showPreviewAtom);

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
        <MenuItem
          onClick={() => {
            setShowEdit((current) => !current);
          }}
        >
          <ListItemIcon>
            <EditNoteIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">編集</span>
          {showEdit && <CheckIcon fontSize="small" className="ml-2" />}
        </MenuItem>

        <MenuItem
          onClick={() => {
            setShowJson((current) => !current);
          }}
        >
          <ListItemIcon>
            <DataObjectIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">JSON</span>
          {showJson && <CheckIcon fontSize="small" className="ml-2" />}
        </MenuItem>

        <MenuItem
          onClick={() => {
            setShowPreview((current) => !current);
          }}
        >
          <ListItemIcon>
            <PreviewIcon fontSize="small" />
          </ListItemIcon>
          <span className="flex-1">プレビュー</span>
          {showPreview && <CheckIcon fontSize="small" className="ml-2" />}
        </MenuItem>
      </Menu>
    </>
  );
}
