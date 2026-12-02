import { Fragment } from "react";

function inline(text, keyPrefix = "i") {
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__")))
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_")))
      return <em key={key}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.startsWith("[")) {
      const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (match && /^(https?:|mailto:)/i.test(match[2]))
        return <a key={key} href={match[2]} target="_blank" rel="noreferrer">{match[1]}</a>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export default function MarkdownContent({ content }) {
  const lines = content.split("\n");
  const blocks = [];
  let paragraph = [];
  let list = [];
  let listType = "ul";
  let code = null;
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(<p key={`p-${blocks.length}`}>{inline(paragraph.join(" "), `p-${blocks.length}`)}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) {
      const List = listType;
      blocks.push(<List key={`list-${blocks.length}`}>{list.map((item, index) => <li key={index}>{inline(item, `l-${index}`)}</li>)}</List>);
      list = [];
    }
  };

  lines.forEach((line) => {
    if (line.startsWith("```")) {
      flushParagraph(); flushList();
      if (code === null) code = [];
      else { blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join("\n")}</code></pre>); code = null; }
      return;
    }
    if (code !== null) { code.push(line); return; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const item = line.match(/^\s*([-*+]\s+|\d+\.\s+)(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const Tag = `h${heading[1].length}`;
      blocks.push(<Tag key={`h-${blocks.length}`}>{inline(heading[2], `h-${blocks.length}`)}</Tag>);
    } else if (item) {
      flushParagraph();
      const nextType = /^\d/.test(item[1]) ? "ol" : "ul";
      if (list.length && listType !== nextType) flushList();
      listType = nextType; list.push(item[2]);
    } else if (!line.trim()) {
      flushParagraph(); flushList();
    } else {
      flushList(); paragraph.push(line.trim());
    }
  });
  flushParagraph(); flushList();
  if (code !== null) blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join("\n")}</code></pre>);
  return <div className="markdown-content">{blocks}</div>;
}
