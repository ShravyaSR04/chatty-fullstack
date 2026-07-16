import { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatHeader from "../components/ChatHeader.jsx";
import MessageBubble from "../components/MessageBubble.jsx";
import TypingIndicator from "../components/TypingIndicator.jsx";
import InputBox from "../components/InputBox.jsx";
import { sendChatMessage } from "../services/api.js";

let idCounter = 0;
const nextId = () => `${Date.now()}-${idCounter++}`;

const makeConversation = () => ({
  id: nextId(),
  title: "New chat",
  messages: [],
});

/**
 * Top-level chat page. Owns all session state:
 *  - the list of conversations (kept in memory only, per the
 *    "save previous conversations during the session" requirement)
 *  - which conversation is active
 *  - the current draft text, loading state, and theme
 */
export default function ChatPage() {
  const [conversations, setConversations] = useState([makeConversation()]);
  const [currentId, setCurrentId] = useState(conversations[0].id);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  const messagesEndRef = useRef(null);

  // Apply/remove the "dark" class Tailwind uses for dark:* variants.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const currentConversation = conversations.find((c) => c.id === currentId);

  // Auto-scroll to the newest message whenever the active conversation's
  // messages change, or while the AI is typing.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentConversation?.messages.length, isLoading]);

  const updateConversation = useCallback((id, updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updater(c) : c))
    );
  }, []);

  const handleNewChat = () => {
    const fresh = makeConversation();
    setConversations((prev) => [fresh, ...prev]);
    setCurrentId(fresh.id);
    setDraft("");
    setError(null);
    setSidebarOpen(false);
  };

  const handleSelectConversation = (id) => {
    setCurrentId(id);
    setError(null);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = (id) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (filtered.length === 0) {
        const fresh = makeConversation();
        setCurrentId(fresh.id);
        return [fresh];
      }
      if (id === currentId) setCurrentId(filtered[0].id);
      return filtered;
    });
  };

  const handleClearChat = () => {
    updateConversation(currentId, (c) => ({ ...c, messages: [], title: "New chat" }));
    setError(null);
  };

  /** Calls the backend with the given message list and appends the reply. */
  const requestReply = async (messagesForApi) => {
    setIsLoading(true);
    setError(null);
    try {
      const { reply } = await sendChatMessage(messagesForApi);
      const assistantMsg = {
        id: nextId(),
        role: "assistant",
        content: reply,
        timestamp: Date.now(),
      };
      updateConversation(currentId, (c) => ({
        ...c,
        messages: [...c.messages, assistantMsg],
      }));
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || isLoading || !currentConversation) return;

    const userMsg = { id: nextId(), role: "user", content: text, timestamp: Date.now() };
    const isFirstMessage = currentConversation.messages.length === 0;

    updateConversation(currentId, (c) => ({
      ...c,
      title: isFirstMessage ? text.slice(0, 40) + (text.length > 40 ? "…" : "") : c.title,
      messages: [...c.messages, userMsg],
    }));
    setDraft("");

    const apiHistory = [...currentConversation.messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));
    await requestReply(apiHistory);
  };

  /** Re-sends the conversation up to (and including) the last user message. */
  const handleRegenerate = async () => {
    if (!currentConversation || isLoading) return;
    const msgs = currentConversation.messages;
    const lastAssistantIdx = [...msgs].reverse().findIndex((m) => m.role === "assistant");
    if (lastAssistantIdx === -1) return;
    const cutIndex = msgs.length - 1 - lastAssistantIdx;

    const trimmed = msgs.slice(0, cutIndex);
    updateConversation(currentId, (c) => ({ ...c, messages: trimmed }));

    const apiHistory = trimmed.map((m) => ({ role: m.role, content: m.content }));
    await requestReply(apiHistory);
  };

  const messages = currentConversation?.messages || [];
  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  // Rough token estimate (~4 characters per token) purely for the UI counter.
  const tokenEstimate = Math.round(
    messages.reduce((sum, m) => sum + m.content.length, 0) / 4
  );

  return (
    <div className="h-screen w-screen flex bg-surface-light dark:bg-surfacedark overflow-hidden">
      <Sidebar
        conversations={conversations}
        currentId={currentId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader
          title={currentConversation?.title || "New chat"}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onClearChat={handleClearChat}
          onOpenSidebar={() => setSidebarOpen(true)}
          messageCount={messages.length}
          tokenCount={tokenEstimate}
        />

        <main className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyState onSuggestion={(text) => setDraft(text)} />
          ) : (
            <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 space-y-6">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  isDark={isDark}
                  isLastAssistant={m.id === lastAssistantId}
                  onRegenerate={handleRegenerate}
                  isLoading={isLoading}
                />
              ))}
              {isLoading && <TypingIndicator />}
              {error && (
                <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5">
                  {error}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        <InputBox
          value={draft}
          onChange={setDraft}
          onSend={handleSend}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

function EmptyState({ onSuggestion }) {
  const suggestions = [
    "Explain quantum computing simply",
    "Write a short poem about the sea",
    "Give me 5 tips to focus better",
    "Compare React and Vue in a table",
  ];
  return (
    <div className="h-full flex flex-col items-center justify-center px-6 text-center">
      <div className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center text-white text-xl font-bold mb-5">
        C
      </div>
      <h2 className="text-2xl font-medium text-gray-800 dark:text-gray-100 mb-6">
        What can I help you with?
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md w-full">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="text-left text-sm px-3.5 py-2.5 rounded-xl border border-black/10
                       dark:border-white/10 text-gray-600 dark:text-gray-300
                       hover:border-accent hover:bg-accent/5 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
