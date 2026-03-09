"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const inviteController_1 = require("../controllers/inviteController");
const express_1 = require("express");
const router = (0, express_1.Router)();
const inviteController = new inviteController_1.InviteController();
router.post('/new', inviteController.createInvite.bind(inviteController));
router.post('/check', inviteController.validateInvite.bind(inviteController));
exports.default = router;
