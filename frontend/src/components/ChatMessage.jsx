import { Cherry } from "lucide-react";
import MarkdownContent from "./MarkdownContent";

export function formatTime(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";
  return (
    <article
      className={`message-row ${isUser ? "message-user" : "message-assistant"}`}
    >
      {!isUser && (
        <span className="message-avatar">
          <Cherry size={15} />
        </span>
      )}
      <div className="message-content">
        <div className="message-meta">
          <strong>{isUser ? "You" : "Tomato Support"}</strong>
          {!isUser && message.streaming && !message.content && (
            <span className="typing-label">Thinking</span>
          )}
          <time>{formatTime(message.createdAt)}</time>
        </div>
        <div className="message-bubble">
          {isUser ? message.content : message.content ? (
            <>
              <MarkdownContent content={message.content} />
              {message.streaming && <span className="stream-cursor" aria-hidden="true" />}
            </>
          ) : message.streaming ? (
            <span className="inline-typing-dots" role="status" aria-label="Tomato Support is thinking">
              <i />
              <i />
              <i />
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
