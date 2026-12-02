import { ArrowUp, Paperclip, Square } from "lucide-react";
import { useRef } from "react";

export default function ChatInput({ value, onChange, onSend, loading, onStop }) {
  const ref = useRef(null);
  const submit = () => {
    if (value.trim() && !loading) {
      onSend();
      if (ref.current) ref.current.style.height = "auto";
    }
  };
  return (
    <div className="composer-wrap">
      <div className="composer">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          placeholder="Ask us anything about your order…"
          disabled={loading}
          onChange={(event) => {
            onChange(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
        />
        <div className="composer-actions">
          <span>
            <Paperclip size={16} /> <span>We’re happy to help</span>
          </span>
          {loading ? (
            <button className="send-button stop-button" aria-label="Stop generating" onClick={onStop}>
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              className="send-button"
              aria-label="Send message"
              onClick={submit}
              disabled={!value.trim()}
            >
              <ArrowUp size={19} />
            </button>
          )}
        </div>
      </div>
      <p className="composer-disclaimer">
        Tomato AI can make mistakes. Please don’t share sensitive information.
      </p>
    </div>
  );
}
