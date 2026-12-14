// Doctor working hours and leave: shared rules used when booking and when
// showing open slots. Dates are "YYYY-MM-DD" strings, slots are
// "09:00 AM - 10:00 AM" strings (the same format appointments store).

// every one-hour slot a doctor can choose from, 8 AM to 8 PM
const ALL_SLOTS = [
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "07:00 PM - 08:00 PM",
];

// what doctors had before they could choose: kept as the default
const DEFAULT_SLOTS = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
];

// 0 = Sunday ... 6 = Saturday
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

// a doctor's slots in time order (falls back to the default set)
const slotsOf = (doctor) => {
  const chosen = doctor?.slots?.length ? doctor.slots : DEFAULT_SLOTS;
  return ALL_SLOTS.filter((s) => chosen.includes(s));
};

const workingDaysOf = (doctor) =>
  doctor?.workingDays?.length ? doctor.workingDays : ALL_DAYS;

const leaveOn = (doctor, date) =>
  (doctor?.leaves || []).find((l) => l.from <= date && date <= l.to) || null;

// Can this doctor be booked on this date? Returns { ok, reason, message }.
const dayStatus = (doctor, date) => {
  const name = `Dr. ${doctor.name}`;

  if (leaveOn(doctor, date)) {
    return {
      ok: false,
      reason: "leave",
      message: `${name} is on leave on this date. Please try another date.`,
    };
  }

  if (!workingDaysOf(doctor).includes(weekday(date))) {
    return {
      ok: false,
      reason: "day-off",
      message: `${name} doesn't see patients on ${DAY_NAMES[weekday(date)]}s. Please try another date.`,
    };
  }

  return { ok: true };
};

// today as "YYYY-MM-DD" in the server's time zone
const todayLocal = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// has today's slot ("09:00 AM - 10:00 AM") already started? (server local time)
const slotStarted = (date, slot) => {
  if (date !== todayLocal()) return false;
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)/.exec(slot || "");
  if (!m) return false;
  let h = Number(m[1]) % 12;
  if (m[3] === "PM") h += 12;
  const start = new Date();
  start.setHours(h, Number(m[2]), 0, 0);
  return start <= new Date();
};

module.exports = {
  todayLocal,
  slotStarted,
  ALL_SLOTS,
  DEFAULT_SLOTS,
  ALL_DAYS,
  DAY_NAMES,
  isDate,
  slotsOf,
  workingDaysOf,
  leaveOn,
  dayStatus,
};
