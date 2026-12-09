// Small shared UI pieces used across pages
import { Container } from "react-bootstrap";

const SERVER = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

// Full URL for an uploaded file path such as "/uploads/x.jpg".
// Full web addresses (e.g. the sample doctors' Unsplash photos) are used as they are.
export const fileUrl = (path) => {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${SERVER}${path}`;
};

export const initials = (name = "") =>
  name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

// Photo if there is one, otherwise the person's initials in a circle
export const Avatar = ({ name, photo, size = 38, className = "" }) => {
  const style = { width: size, height: size, fontSize: size * 0.36 };
  return photo ? (
    <img src={fileUrl(photo)} alt={name} className={`avatar ${className}`} style={style} />
  ) : (
    <span className={`avatar ${className}`} style={style} aria-hidden="true">
      {initials(name)}
    </span>
  );
};

export const PageHeader = ({ eyebrow, title, subtitle, children }) => (
  <div className="page-header">
    <Container className="d-flex flex-wrap align-items-end justify-content-between gap-3">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
    </Container>
  </div>
);

export const EmptyState = ({ icon: Icon, title, text, children }) => (
  <div className="empty-state">
    {Icon && (
      <span className="icon-tile">
        <Icon size={26} />
      </span>
    )}
    <h5>{title}</h5>
    {text && <p className="mb-3">{text}</p>}
    {children}
  </div>
);

export const StatCard = ({ icon: Icon, value, label }) => (
  <div className="surface stat-card h-100">
    <span className="icon-tile">
      <Icon size={22} />
    </span>
    <div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  </div>
);

// Centered card used by Login and Register
export const AuthCard = ({ icon: Icon, title, subtitle, children, footer }) => (
  <Container className="py-5">
    <div className="auth-card surface mx-auto">
      <div className="text-center mb-4">
        {Icon && (
          <span className="icon-tile mb-3">
            <Icon size={24} />
          </span>
        )}
        <h2 className="h3 mb-1">{title}</h2>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {children}
      {footer && <div className="text-center mt-4 small">{footer}</div>}
    </div>
  </Container>
);

export const PageLoader = () => (
  <div className="d-flex justify-content-center align-items-center py-5">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading…</span>
    </div>
  </div>
);
