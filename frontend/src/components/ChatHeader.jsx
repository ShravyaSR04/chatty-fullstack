import { Menu, Sun, Moon, Eraser } from "lucide-react";

/**
 * Top bar: mobile sidebar toggle, current chat title, message/token
 * counter, clear-chat button, and light/dark mode toggle.
 */
export default function ChatHeader({
  title,
  isDark,
  onToggleTheme,
  onClearChat,
  onOpenSidebar,
  messageCount,
  tokenCount,
}) {
  return (
    <header
      className="h-14 flex items-center justify-between px-3 md:px-6
                 border-b border-black/5 dark:border-white/10
                 bg-surface-light dark:bg-surfacedark flex-shrink-0"
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onOpenSidebar}
          className="md:hidden p-1.5 text-gray-500 dark:text-gray-400"
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 md:gap-3">
        {messageCount > 0 && (
          <span className="hidden sm:inline text-xs text-gray-400 dark:text-gray-500">
            {messageCount} messages · ~{tokenCount} tokens
          </span>
        )}

        <button
          onClick={onClearChat}
          title="Clear chat"
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400
                     hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <Eraser size={16} />
        </button>

        <button
          onClick={onToggleTheme}
          title="Toggle theme"
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400
                     hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
