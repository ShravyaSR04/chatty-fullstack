// services/api.js
// -----------------------------------------------------------------------
// Thin wrapper around the backend's /chat endpoint. Keeping all fetch
// logic in one place makes it easy to swap the backend URL or add
// features like retries/auth headers later without touching components.
// -----------------------------------------------------------------------

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Sends the full conversation history to the backend and returns the
 * AI's reply text.
 *
 * @param {Array<{role: 'user'|'assistant', content: string}>} messages
 * @returns {Promise<{reply: string, model: string, response_time_ms: number}>}
 */
export async function sendChatMessage(messages) {
  let response;
  try {
    response = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
  } catch (networkError) {
    // fetch itself throws only on network-level failures (server down, CORS, offline)
    throw new Error(
      "Couldn't reach the backend. Is it running at " + API_URL + "?"
    );
  }

  if (!response.ok) {
    let detail = "Something went wrong talking to the AI.";
    try {
      const errorBody = await response.json();
      detail = errorBody.detail || detail;
    } catch {
      // response wasn't JSON - keep the default message
    }
    throw new Error(detail);
  }

  return response.json();
}
