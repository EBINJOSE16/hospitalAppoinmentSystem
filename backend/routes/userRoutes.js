const express = require("express");

const {
  userRegistration,
  userLogin,
  userLogout,
  getAllusers,
  updateUserStatus,
  deleteUser,
  changeUserRole,
  adminCreateUser,
  getRoleRequests,
  decideRoleRequest,
  updateAdminAccount,
} = require("../controllers/userController");

const { userAuthenticate, adminAccess, superAdminOnly } = require("../middlewares/auth");

const upload = require("../middlewares/file-uploads");

const router = express.Router();

/* ================= AUTH ================= */

router.post(
  "/register",
  upload.single("profilePhoto"),
  userRegistration
);

router.post("/login", userLogin);

router.post("/logout", userLogout);

/* ================= ADMIN ONLY ================= */

router.post(
  "/admin-create",
  userAuthenticate,
  adminAccess("admin"),
  adminCreateUser
);

router.get(
  "/alluser",
  userAuthenticate,
  adminAccess("admin"),
  getAllusers
);

router.patch(
  "/user-status/:userId",
  userAuthenticate,
  adminAccess("admin"),
  updateUserStatus
);

/* ================= ADMIN APPROVALS ================= */

router.get(
  "/role-requests",
  userAuthenticate,
  adminAccess("admin"),
  getRoleRequests
);

router.patch(
  "/role-requests/:id",
  userAuthenticate,
  adminAccess("admin"),
  superAdminOnly,
  decideRoleRequest
);

/* ================= SUPER ADMIN: MANAGE ADMINS ================= */

router.put(
  "/admin-account/:id",
  userAuthenticate,
  adminAccess("admin"),
  superAdminOnly,
  updateAdminAccount
);

router.delete(
  "/:id",
  userAuthenticate,
  adminAccess("admin"),
  deleteUser
);



/* ================= ROLE CHANGE ================= */

router.put(
  "/change-role/:userId",
  userAuthenticate,
  adminAccess("admin"),
  changeUserRole
);

module.exports = router;