import {
  ArrowUpRight,
  ClipboardList,
  LifeBuoy,
  PackageSearch,
  RefreshCw,
} from "lucide-react";

const suggestions = [
  {
    title: "Track my order",
    detail: "Get an update on your delivery",
    icon: PackageSearch,
    message: "I'd like to track my order.",
  },
  {
    title: "Request a refund",
    detail: "Help with a recent payment",
    icon: RefreshCw,
    message: "I need help requesting a refund.",
  },
  {
    title: "Report a problem",
    detail: "Tell us what went wrong",
    icon: ClipboardList,
    message: "I need to report a problem with my order.",
  },
  {
    title: "Food ordering help",
    detail: "Questions about placing an order",
    icon: LifeBuoy,
    message: "I need help with food ordering.",
  },
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <section className="welcome-screen">
      <div className="welcome-copy">
        <div className="welcome-eyebrow">
          <span className="eyebrow-line" /> HERE FOR YOU, ALWAYS
        </div>
        <h1>
          Hello! Welcome to
          <br />
          <em>Tomato Support.</em>
        </h1>
        <p className="welcome-subtitle">How can I help you today?</p>
      </div>
      <div className="suggestion-heading">
        <span>QUICK START</span>
        <span>Choose a topic to get started</span>
      </div>
      <div className="suggestion-grid">
        {suggestions.map(({ title, detail, icon: Icon, message }, index) => (
          <button
            className="suggestion-card"
            key={title}
            onClick={() => onSuggestion(message)}
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <span className="suggestion-icon">
              <Icon size={19} strokeWidth={1.8} />
            </span>
            <span className="suggestion-text">
              <strong>{title}</strong>
              <small>{detail}</small>
            </span>
            <ArrowUpRight className="suggestion-arrow" size={16} />
          </button>
        ))}
      </div>
      <div className="welcome-note">
        <span className="note-sparkle">✳</span> A real person’s care, powered by
        a little AI magic.
      </div>
    </section>
  );
}
