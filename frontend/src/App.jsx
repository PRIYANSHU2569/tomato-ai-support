import { useEffect, useRef, useState } from "react";
import ChatHeader from "./components/ChatHeader";
import ChatInput from "./components/ChatInput";
import ChatMessage from "./components/ChatMessage";
import Sidebar from "./components/Sidebar";
import WelcomeScreen from "./components/WelcomeScreen";
import { clearConversation, streamMessage } from "./services/chatService";

const STORAGE_KEY = "tomato-ai-chat-session";

function getSavedMessages() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function App() {
  const [messages, setMessages] = useState(getSavedMessages);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function handleSend(text = draft) {
    const content = text.trim();
    if (!content || loading) return;
    const userMessage = {
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setError("");
    setLoading(true);
    const assistantId = `assistant-${Date.now()}`;
    const controller = new AbortController();
    abortRef.current = controller;
    setMessages((current) => [
      ...current,
      { role: "assistant", content: "", createdAt: new Date().toISOString(), id: assistantId, streaming: true },
    ]);
    try {
      await streamMessage(content, {
        signal: controller.signal,
        onChunk: (chunk) => setMessages((current) => current.map((message) =>
          message.id === assistantId ? { ...message, content: message.content + chunk } : message,
        )),
      });
    } catch (issue) {
      if (controller.signal.aborted) return;
      setError(
        issue.message.includes("Failed to fetch")
          ? "We couldn’t reach Tomato Support. Please check that the support service is running, then try again."
          : issue.message || "Something went wrong. Please try again.",
      );
    } finally {
      setMessages((current) => current.flatMap((message) => {
        if (message.id !== assistantId) return [message];
        return message.content
          ? [{ ...message, streaming: false }]
          : [];
      }));
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }

  function stopGeneration() {
    abortRef.current?.abort();
  }

  async function handleClear() {
    if (clearing || loading || !messages.length) return;
    setClearing(true);
    setError("");
    try {
      await clearConversation();
      setMessages([]);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (issue) {
      setError(
        issue.message.includes("Failed to fetch")
          ? "We couldn’t connect to clear the conversation. Please try again."
          : issue.message || "Could not clear the conversation.",
      );
    } finally {
      setClearing(false);
    }
  }

  async function newChat() {
    if (!loading) {
      if (messages.length) await handleClear();
      else setError("");
      setDraft("");
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        hasMessages={messages.length > 0}
        onNewChat={newChat}
        onClear={handleClear}
        clearing={clearing}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <main className="main-panel">
        <ChatHeader onMenu={() => setMobileOpen(true)} />
        {messages.length === 0 ? (
          <div className="welcome-area">
            <WelcomeScreen onSuggestion={handleSend} />
          </div>
        ) : (
          <div className="conversation-area">
            <div className="message-list">
              <div className="conversation-date">TODAY</div>
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id || `${message.createdAt}-${index}`}
                  message={message}
                />
              ))}
              {error && (
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>
        )}
        {messages.length === 0 && error && (
          <div className="welcome-error" role="alert">
            {error}
          </div>
        )}
        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={() => handleSend()}
          loading={loading}
          onStop={stopGeneration}
        />
      </main>
    </div>
  );
}
