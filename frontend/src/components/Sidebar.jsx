import {
  CircleHelp,
  MessageSquareText,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import Brand from "./Brand";

export default function Sidebar({
  hasMessages,
  onNewChat,
  onClear,
  clearing,
  mobileOpen,
  onClose,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close menu"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="new-chat-button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
          >
            <Plus size={18} /> <span>New conversation</span>
          </button>
          <div className="sidebar-label">YOUR SPACE</div>
          <button
            className={`conversation-row ${hasMessages ? "conversation-active" : ""}`}
            onClick={onClose}
          >
            <MessageSquareText size={17} />
            <span>
              {hasMessages ? "Current conversation" : "Your conversations"}
            </span>
            {hasMessages && <i />}
          </button>
        </div>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">
              <CircleHelp size={17} />
            </span>
            <div>
              <strong>Need a little more help?</strong>
              <p>Our team is here for you.</p>
            </div>
          </div>
          <button
            className="clear-button"
            onClick={onClear}
            disabled={!hasMessages || clearing}
          >
            <Trash2 size={16} /> {clearing ? "Clearing…" : "Clear conversation"}
          </button>
          <div className="powered">
            <span>
              <Sparkles size={13} /> Powered by AI
            </span>
            <span className="powered-dot" />
          </div>
        </div>
      </aside>
    </>
  );
}
