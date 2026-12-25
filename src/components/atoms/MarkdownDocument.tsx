"use client";

import markdownit from "markdown-it";
import { useMemo } from "react";
import removeMd from "remove-markdown";
import { cn } from "@/utils/cn";

const md = markdownit();

type Props = {
  className?: string;
  markdownText?: string;
  isPlain?: boolean;
};

export function MarkdownDocument({ className, markdownText, isPlain }: Props) {
  const renderedHtml = useMemo(() => {
    return markdownText ? md.render(markdownText) : "";
  }, [markdownText]);

  return (
    markdownText && (
      <div className={className}>
        {isPlain ? (
          <pre className={cn(className, "text-wrap")}>
            {removeMd(markdownText)}
          </pre>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
        )}
      </div>
    )
  );
}
