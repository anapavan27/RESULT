import { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

export function MarkdownView({ markdown }: { markdown: string }) {
  const html = useMemo(() => {
    const rawHtml = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string;
    return DOMPurify.sanitize(rawHtml);
  }, [markdown]);

  // eslint-disable-next-line react/no-danger
  return <div className="markdown-view" dangerouslySetInnerHTML={{ __html: html }} />;
}
