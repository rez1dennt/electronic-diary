"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.telegramWebhook = telegramWebhook;
const bot_1 = require("./bot");
async function telegramWebhook(req, res) {
    try {
        await bot_1.telegramBot.handleUpdate(req.body);
        res.sendStatus(200);
    }
    catch (error) {
        console.error("Telegram webhook error:", error);
        res.sendStatus(500);
    }
}
