"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const loginAttempsController_1 = require("../controllers/new/loginAttempsController");
const express_1 = require("express");
const router = (0, express_1.Router)();
const loginAttemptController = new loginAttempsController_1.LoginAttemptController();
router.get('/all', loginAttemptController.getAll.bind(loginAttemptController));
router.post('/checkConfirm', loginAttemptController.checkConfirmedToken.bind(loginAttemptController));
exports.default = router;
