import { Cherry } from "lucide-react";

export default function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <span className="brand-mark">
        <Cherry size={21} strokeWidth={2.3} />
      </span>
      {!compact && (
        <span className="brand-name">
          tomato<span>ai</span>
        </span>
      )}
    </div>
  );
}
