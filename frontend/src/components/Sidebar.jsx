import { Plus, MessageSquare, Trash2, X } from "lucide-react";

/**
 * Left sidebar: brand header, "New chat" button, and the list of
 * conversations created during this session (in-memory only, per the
 * "save previous conversations during the session" requirement).
 */
export default function Sidebar({
  conversations,
  currentId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Mobile overlay - click to close sidebar on small screens */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:static z-30 top-0 left-0 h-full w-72 flex-shrink-0
          bg-surface-sidebar dark:bg-surfacedark-sidebar
          border-r border-black/5 dark:border-white/10
          flex flex-col transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm">
              C
            </div>
            <span className="font-semibold text-gray-800 dark:text-gray-100">
              Chatty
            </span>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-gray-500 dark:text-gray-400 p-1"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg
                       border border-black/10 dark:border-white/15
                       text-sm text-gray-700 dark:text-gray-200
                       hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <Plus size={16} />
            New chat
          </button>
        </div>

        <div className="mt-4 px-2 flex-1 overflow-y-auto">
          <p className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
            Recents
          </p>

          {conversations.length === 0 && (
            <p className="px-3 py-2 text-sm text-gray-400 dark:text-gray-500">
              No conversations yet
            </p>
          )}

          <ul className="space-y-0.5">
            {conversations.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => onSelectConversation(c.id)}
                  className={`
                    group w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm
                    transition-colors truncate
                    ${
                      c.id === currentId
                        ? "bg-black/10 dark:bg-white/15 text-gray-900 dark:text-white"
                        : "text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
                    }
                  `}
                >
                  <MessageSquare size={14} className="flex-shrink-0 opacity-60" />
                  <span className="truncate flex-1">{c.title}</span>
                  <span
                    role="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 flex-shrink-0"
                    aria-label="Delete conversation"
                  >
                    <Trash2 size={14} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="px-4 py-3 border-t border-black/5 dark:border-white/10 text-xs text-gray-400 dark:text-gray-500">
          Chats are saved for this session only.
        </div>
      </aside>
    </>
  );
}
