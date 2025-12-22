import { Bot, Context } from 'grammy';
import dotenv from 'dotenv';
import path from 'path';

// Укажите путь к .env относительно файла bot.ts
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const API_URL = process.env.API_URL;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

export const telegramBot = new Bot<Context>(BOT_TOKEN);

const userTokens = new Map<number, string>();

telegramBot.command("start", async (ctx) => {
    const token = ctx.match; // ← ВОТ ОН

    if (!token) {
        await ctx.reply("Перейди по ссылке с сайта");
        return;
    }

    // сохраним token для этого пользователя
    await ctx.reply(
        "Отправь код, который ты видишь на сайте"
    );

    userTokens.set(ctx.from!.id, token);
});


telegramBot.on("message:text", async (ctx) => {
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

        await ctx.reply(
            "✅ Успешно!\n\n" +
            "Ты вошёл в систему. Вернись на сайт."
        );

    } catch (err) {
        console.error("Telegram auth error:", err);
        await ctx.reply("⚠️ Ошибка сервера. Попробуй позже.");
    }
});
