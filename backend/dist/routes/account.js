"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const accountController_1 = require("../controllers/accountController");
const express_1 = require("express");
const router = (0, express_1.Router)();
const accountController = new accountController_1.AccountController();
router.post('/createAccount', accountController.createAccount.bind(accountController));
router.post('/getDataBySession', accountController.getAccountDataBySessionToken.bind(accountController));
exports.default = router;
