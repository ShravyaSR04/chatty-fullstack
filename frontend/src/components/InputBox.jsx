import { useRef, useEffect } from "react";
import { ArrowUp, Loader2 } from "lucide-react";

/**
 * Fixed-at-bottom message composer.
 * - Enter sends the message
 * - Shift+Enter inserts a newline
 * - Textarea auto-grows up to a max height
 */
export default function InputBox({ value, onChange, onSend, isLoading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) onSend();
    }
  };

  return (
    <div className="px-4 pb-4 pt-2 md:px-8">
      <div
        className="max-w-3xl mx-auto flex items-end gap-2 rounded-2xl
                   bg-white dark:bg-surfacedark-soft
                   border border-black/10 dark:border-white/10
                   shadow-sm px-3 py-2"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Chatty…"
          disabled={isLoading}
          className="flex-1 resize-none bg-transparent outline-none text-[15px]
                     text-gray-800 dark:text-gray-100 placeholder-gray-400
                     dark:placeholder-gray-500 py-1.5 max-h-[200px]"
        />
        <button
          onClick={onSend}
          disabled={!value.trim() || isLoading}
          className="w-9 h-9 flex-shrink-0 rounded-full bg-accent hover:bg-accent-hover
                     disabled:opacity-30 disabled:cursor-not-allowed
                     text-white flex items-center justify-center transition-colors"
          aria-label="Send message"
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ArrowUp size={16} />
          )}
        </button>
      </div>
      <p className="text-center text-[11px] text-gray-400 dark:text-gray-500 mt-2">
        Chatty can make mistakes. Press Enter to send, Shift+Enter for a new line.
      </p>
    </div>
  );
}
