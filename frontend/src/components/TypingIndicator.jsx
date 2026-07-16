/** Small animated "..." bubble shown while the AI is generating a reply. */
export default function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fadeIn">
      <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold">
        C
      </div>
      <div className="bg-surface-soft dark:bg-surfacedark-soft rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce1" />
        <span
          className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce1"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 animate-bounce1"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
    </div>
  );
}
