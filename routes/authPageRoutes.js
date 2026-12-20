"use strict";

const router = require("express").Router();
const controller = require("../controllers/authPageController");
const authRateLimit = require("../middleware/authRateLimit");
const { requireUserPage } = require("../middleware/auth");
const { prepareAuthForm, verifyCsrf } = require("../services/sessionService");

router.use(prepareAuthForm);

// Account pages
router.get("/login", controller.getLoginPage);
router.get("/register", controller.getRegisterPage);
router.get("/forgot-password", controller.getForgotPasswordPage);
router.get("/profile", requireUserPage, controller.getProfilePage);

// Form submissions (POST only)
router.post("/login", verifyCsrf, authRateLimit, controller.login);
router.post("/register", verifyCsrf, authRateLimit, controller.register);
router.post("/forgot-password", verifyCsrf, controller.forgotPassword);
router.post("/logout", verifyCsrf, controller.logout);

module.exports = router;
