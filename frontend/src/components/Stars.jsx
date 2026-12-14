import { FaStar, FaStarHalfStroke, FaRegStar } from "react-icons/fa6";

// Read-only stars, e.g. 4.5 -> four full stars and a half
export const Stars = ({ value = 0, size = 14 }) => (
  <span className="stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) =>
      value >= n ? (
        <FaStar key={n} size={size} />
      ) : value >= n - 0.5 ? (
        <FaStarHalfStroke key={n} size={size} />
      ) : (
        <FaRegStar key={n} size={size} className="empty" />
      )
    )}
  </span>
);

// "★★★★☆ 4.3 (12 reviews)", or "No reviews yet"
export const RatingLine = ({ avg = 0, count = 0, size = 13 }) =>
  count > 0 ? (
    <span className="rating-line">
      <Stars value={avg} size={size} />
      <strong>{Number(avg).toFixed(1)}</strong>
      <span>({count} review{count === 1 ? "" : "s"})</span>
    </span>
  ) : (
    <span className="rating-line">No reviews yet</span>
  );

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Clickable 1-5 star picker
export const StarInput = ({ value, onChange }) => (
  <div>
    <div className="star-input" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={value >= n ? "on" : ""}
          onClick={() => onChange(n)}
        >
          <FaStar />
        </button>
      ))}
    </div>
    <div className="small text-muted" style={{ minHeight: 20 }}>{WORDS[value] || "Tap a star"}</div>
  </div>
);
