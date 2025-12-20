"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.telegramBot = void 0;
const grammy_1 = require("grammy");
const API_URL = "https://dolores-subtransparent-unrobustly.ngrok-free.dev/api"; //   https://delpha-nonirrigable-estella.ngrok-free.dev  сашук твой
const BOT_TOKEN = "8290407637:AAFRhwCx317zESvL4rbedRP_p2etBr9ZVq0";
exports.telegramBot = new grammy_1.Bot(BOT_TOKEN);
const userTokens = new Map();
exports.telegramBot.command("start", async (ctx) => {
    const token = ctx.match; // ← ВОТ ОН
    if (!token) {
        await ctx.reply("Перейди по ссылке с сайта");
        return;
    }
    // сохраним token для этого пользователя
    await ctx.reply("Отправь код, который ты видишь на сайте");
    userTokens.set(ctx.from.id, token);
});
exports.telegramBot.on("message:text", async (ctx) => {
    const code = ctx.message.text.trim();
    const telegramUserId = ctx.from?.id;
    if (!telegramUserId) {
        await ctx.reply("Ошибка идентификации");
        return;
    }
    // ⚠️ token ты должен сохранить на клиенте
    // Обычно его передают как deeplink или пользователь вводит
    // Например: /start <token>
    const attemptToken = userTokens.get(telegramUserId);
    if (!attemptToken) {
        await ctx.reply("❌ Нет токена попытки входа. Вернись на сайт.");
        return;
    }
    // сделать проверку токена (его состояние и существует ли вообще)
    try {
        const response = await fetch(`${API_URL}/auth/checkSessionCode`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                platform: "telegram",
                token: attemptToken,
                code,
                platform_user_id: telegramUserId
            })
        });
        const result = await response.json();
        if (!result.success) {
            await ctx.reply("❌ Неверный код или он истёк");
            return;
        }
        await ctx.reply("✅ Успешно!\n\n" +
            "Ты вошёл в систему. Вернись на сайт.");
    }
    catch (err) {
        console.error("Telegram auth error:", err);
        await ctx.reply("⚠️ Ошибка сервера. Попробуй позже.");
    }
});
