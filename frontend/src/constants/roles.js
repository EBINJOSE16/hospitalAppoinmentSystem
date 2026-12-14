// Roles. An admin who keeps a linked doctor profile is both a doctor and an
// admin ("Doctor · Admin"), e.g. a senior doctor who also runs the hospital panel.

export const ROLE_LABEL = {
  user: "User",
  doctor: "Doctor",
  admin: "Admin",
  "doctor-admin": "Doctor · Admin",
};

// one key per person: "user" | "doctor" | "admin" | "doctor-admin"
export const roleKey = (user) =>
  user?.role === "admin" && user?.doctorProfile ? "doctor-admin" : user?.role || "user";

// every role a person has, e.g. ["admin", "doctor"]
export const rolesOf = (user) =>
  roleKey(user) === "doctor-admin" ? ["admin", "doctor"] : [user?.role || "user"];

export const isDoctor = (user) => rolesOf(user).includes("doctor");
export const isAdmin = (user) => rolesOf(user).includes("admin");

// "a Doctor", "an Admin", "a Doctor · Admin"
export const withArticle = (key) => `${key === "admin" ? "an" : "a"} ${ROLE_LABEL[key] || key}`;
