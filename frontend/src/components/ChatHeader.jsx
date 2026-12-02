import { Menu, MoreHorizontal } from "lucide-react";
import Brand from "./Brand";

export default function ChatHeader({ onMenu }) {
  return (
    <header className="chat-header">
      <button
        className="mobile-menu icon-button"
        aria-label="Open menu"
        onClick={onMenu}
      >
        <Menu size={21} />
      </button>
      <div className="header-brand-mobile">
        <Brand />
      </div>
      <div className="assistant-status">
        <span className="status-avatar">t</span>
        <div>
          <strong>Tomato Support</strong>
          <span>
            <i /> AI Assistant Online
          </span>
        </div>
      </div>
      <div className="header-spacer" />
      <div className="header-caption">
        Your personal food ordering support assistant
      </div>
      <button className="icon-button header-more" aria-label="More options">
        <MoreHorizontal size={21} />
      </button>
    </header>
  );
}
