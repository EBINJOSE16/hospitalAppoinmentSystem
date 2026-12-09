const express = require("express");

const { userRegistration, userLogin, userLogout, getAllusers, updateUserStatus, deleteUser, changeUserRole, adminCreateUser } = require("../controllers/userController");

const { userAuthenticate, adminAccess } = require("../middlewares/auth");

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