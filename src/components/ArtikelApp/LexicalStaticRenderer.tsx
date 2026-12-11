import React from "react";

interface SerializedNode {
  type?: string;
  tag?: string;
  listType?: string;
  format?: string | number;
  text?: string;
  url?: string;
  src?: string;
  altText?: string;
  children?: SerializedNode[];
  value?: number;
}

const ALIGN_CLASS_MAP: Record<string, string> = {
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
  left: "text-left",
};

function sanitizeHref(url?: string): string {
  if (!url) return "#";
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

function renderFormattedText(text: string, format: number | string | undefined, key: React.Key): React.ReactNode {
  if (!text) return null;
  const mask = typeof format === "number" ? format : 0;
  let node: React.ReactNode = text;

  if (mask & 16) {
    node = (
      <code className="bg-surface-container-low text-sm font-mono p-1 px-2 rounded-md">
        {node}
      </code>
    );
  }
  if (mask & 1) node = <strong>{node}</strong>;
  if (mask & 2) node = <em>{node}</em>;
  if (mask & 4) node = <del>{node}</del>;
  if (mask & 8) node = <u>{node}</u>;
  if (mask & 32) node = <sub>{node}</sub>;
  if (mask & 64) node = <sup>{node}</sup>;

  return <React.Fragment key={key}>{node}</React.Fragment>;
}

function renderNodes(nodes: SerializedNode[] | undefined, prefix: string): React.ReactNode[] {
  if (!Array.isArray(nodes)) return [];
  return nodes.map((node, index) => renderNode(node, `${prefix}-${index}`));
}

function renderNode(node: SerializedNode, key: string): React.ReactNode {
  if (!node || typeof node !== "object") return null;

  const alignClass = typeof node.format === "string" ? ALIGN_CLASS_MAP[node.format] || "" : "";

  switch (node.type) {
    case "root":
      return <React.Fragment key={key}>{renderNodes(node.children, key)}</React.Fragment>;

    case "text":
      return renderFormattedText(node.text || "", node.format, key);

    case "linebreak":
      return <br key={key} />;

    case "paragraph": {
      const children = renderNodes(node.children, key);
      if (children.length === 0) {
        return <p key={key} className="mb-4 h-2" aria-hidden="true" />;
      }
      return (
        <p key={key} className={`mb-4 leading-relaxed text-on-surface text-base md:text-lg font-sans ${alignClass}`.trim()}>
          {children}
        </p>
      );
    }

    case "heading": {
      const children = renderNodes(node.children, key);
      // Demote h1 inside article body to h2 so page retains a single semantic H1 in <header>
      const tag = node.tag === "h1" ? "h2" : node.tag;
      if (tag === "h2") {
        return (
          <h2 key={key} className={`font-serif text-2xl md:text-3xl font-bold mt-8 mb-4 text-[#14201D] ${alignClass}`.trim()}>
            {children}
          </h2>
        );
      }
      if (tag === "h3") {
        return (
          <h3 key={key} className={`font-serif text-xl md:text-2xl font-bold mt-6 mb-3 text-[#14201D] ${alignClass}`.trim()}>
            {children}
          </h3>
        );
      }
      return (
        <h4 key={key} className={`font-serif text-lg md:text-xl font-bold mt-5 mb-2 text-[#14201D] ${alignClass}`.trim()}>
          {children}
        </h4>
      );
    }

    case "list": {
      const children = renderNodes(node.children, key);
      if (node.listType === "number" || node.tag === "ol") {
        return (
          <ol key={key} className="list-decimal list-inside mb-4 pl-4 text-on-surface text-base md:text-lg space-y-2 font-sans">
            {children}
          </ol>
        );
      }
      return (
        <ul key={key} className="list-disc list-inside mb-4 pl-4 text-on-surface text-base md:text-lg space-y-2 font-sans">
          {children}
        </ul>
      );
    }

    case "listitem":
      return (
        <li key={key} className="ml-2 leading-relaxed">
          {renderNodes(node.children, key)}
        </li>
      );

    case "quote":
      return (
        <blockquote
          key={key}
          className={`border-l-4 border-[#3E7B28] bg-[#EBF4E7] p-4 my-6 text-[#0B4F42] italic rounded-r-xl text-base md:text-lg font-sans ${alignClass}`.trim()}
        >
          {renderNodes(node.children, key)}
        </blockquote>
      );

    case "code":
      return (
        <pre key={key} className="bg-surface-container-low text-sm font-mono p-4 rounded-xl overflow-x-auto my-4">
          <code>{renderNodes(node.children, key)}</code>
        </pre>
      );

    case "code-highlight":
      return <React.Fragment key={key}>{node.text || ""}</React.Fragment>;

    case "link":
    case "autolink": {
      const href = sanitizeHref(node.url);
      const isExternal = /^https?:\/\//i.test(href);
      return (
        <a
          key={key}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-[#0B4F42] underline font-medium hover:text-[#9E232A]"
        >
          {renderNodes(node.children, key)}
        </a>
      );
    }

    case "image":
      if (!node.src) return null;
      return (
        <span key={key} className="flex justify-center my-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={node.src}
            alt={node.altText || "Ilustrasi artikel"}
            loading="lazy"
            className="max-w-full rounded-2xl shadow-sm border border-[#D5E8D0] cursor-zoom-in hover:opacity-95 transition-opacity"
            title="Klik untuk Zoom Gambar"
          />
        </span>
      );

    case "horizontalrule":
      return <hr key={key} className="my-6 border-[#D5E8D0]" />;

    default:
      if (Array.isArray(node.children) && node.children.length > 0) {
        return <React.Fragment key={key}>{renderNodes(node.children, key)}</React.Fragment>;
      }
      if (node.text) {
        return renderFormattedText(node.text, node.format, key);
      }
      return null;
  }
}

export default function LexicalStaticRenderer({ content }: { content: string | object }) {
  let parsed: { root?: SerializedNode } | SerializedNode | null = null;

  if (content && typeof content === "object") {
    parsed = content as SerializedNode;
  } else if (typeof content === "string" && content.trim()) {
    try {
      parsed = JSON.parse(content);
    } catch {
      return (
        <div className="whitespace-pre-line leading-relaxed text-on-surface text-base md:text-lg font-sans">
          {content}
        </div>
      );
    }
  }

  const rootNode = parsed && "root" in parsed && parsed.root ? parsed.root : (parsed as SerializedNode | null);
  if (!rootNode) {
    return (
      <p className="text-on-surface-variant text-base font-sans">
        Konten artikel tidak tersedia.
      </p>
    );
  }

  return <div className="min-h-[200px]">{renderNode(rootNode, "root")}</div>;
}
