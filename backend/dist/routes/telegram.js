"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/webhook/telegramWebhook.ts
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const telegram_webhook_1 = require("../bots/telegram/telegram.webhook");
const router = express_1.default.Router();
// Telegram присылает JSON, поэтому нужен bodyParser
router.use(body_parser_1.default.json());
router.post('/webhook', telegram_webhook_1.telegramWebhook);
exports.default = router;
