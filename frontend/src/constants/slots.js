// Default appointment times (doctors who haven't chosen their own get these).
// Each doctor's own times come from the server (doctor.slots).
export const slots = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
];

// Days of the week, 0 = Sunday (same numbering as the server)
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "2026-12-14" -> "Mon, 14 Dec 2026"
export const prettyDate = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

// a leave as text: "Mon, 21 Dec 2026" or "Mon, 21 Dec 2026 – Wed, 23 Dec 2026"
export const leaveRange = (leave) =>
  leave.from === leave.to
    ? prettyDate(leave.from)
    : `${prettyDate(leave.from)} – ${prettyDate(leave.to)}`;

// today as "YYYY-MM-DD" in the local time zone
export const todayLocal = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Appointment statuses: label and pill style
export const STATUS = {
  booked: { label: "Booked", className: "pill" },
  completed: { label: "Completed", className: "pill pill-success" },
  no_show: { label: "No-show", className: "pill pill-muted" },
  cancelled: { label: "Cancelled", className: "pill pill-danger" },
};

// a status pill's info, treating old appointments without one as booked
export const statusOf = (appointment) => STATUS[appointment?.status] || STATUS.booked;
