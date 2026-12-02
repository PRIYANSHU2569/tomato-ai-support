import { Cherry } from "lucide-react";

export default function LoadingIndicator() {
  return (
    <div
      className="message-row message-assistant loading-row"
      aria-label="Tomato Support is replying"
    >
      <span className="message-avatar">
        <Cherry size={15} />
      </span>
      <div className="message-content">
        <div className="message-meta">
          <strong>Tomato Support</strong>
          <span className="typing-label">Thinking</span>
        </div>
        <div className="typing-bubble">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}
