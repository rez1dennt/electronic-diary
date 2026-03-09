"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sessionController_1 = require("../controllers/sessionController");
const express_1 = require("express");
const router = (0, express_1.Router)();
const authSessionController = new sessionController_1.SessionController();
router.post('/check', authSessionController.check.bind(authSessionController));
// router.post('/checkSessionCode', authSessionController.checkSession_Code_UserID.bind(authSessionController));
exports.default = router;
