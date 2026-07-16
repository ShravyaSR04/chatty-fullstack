import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, RotateCcw, User } from "lucide-react";

/**
 * Renders a single chat message (user or assistant) as a rounded bubble.
 * Assistant messages support full Markdown (headings, lists, tables,
 * fenced code blocks with syntax highlighting).
 */
export default function MessageBubble({
  message,
  isDark,
  isLastAssistant,
  onRegenerate,
  isLoading,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isUser) {
    return (
      <div className="flex justify-end gap-3 animate-fadeIn">
        <div className="max-w-[75%] md:max-w-[65%]">
          <div className="bg-accent text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div className="text-[11px] text-gray-400 dark:text-gray-500 text-right mt-1 pr-1">
            {time}
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center flex-shrink-0 mt-0.5">
          <User size={14} className="text-gray-600 dark:text-gray-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 animate-fadeIn">
      <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold">
        C
      </div>
      <div className="max-w-[80%] md:max-w-[72%] min-w-0">
        <div className="bg-surface-soft dark:bg-surfacedark-soft rounded-2xl rounded-tl-sm px-4 py-2.5 text-[15px] text-gray-800 dark:text-gray-100">
          <div className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");
                  if (inline) {
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <SyntaxHighlighter
                      style={isDark ? oneDark : oneLight}
                      language={match ? match[1] : "text"}
                      PreTag="div"
                      customStyle={{ margin: 0, fontSize: "13px", borderRadius: "10px" }}
                      {...props}
                    >
                      {String(children).replace(/\n$/, "")}
                    </SyntaxHighlighter>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-1 pl-1">
          <span className="text-[11px] text-gray-400 dark:text-gray-500">{time}</span>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>

          {isLastAssistant && !isLoading && (
            <button
              onClick={onRegenerate}
              className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              <RotateCcw size={12} />
              Regenerate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
