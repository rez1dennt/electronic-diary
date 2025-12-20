import { Request, Response } from "express";
import { telegramBot } from "./bot";

export async function telegramWebhook(req: Request, res: Response) {
    try {
        await telegramBot.handleUpdate(req.body);
        res.sendStatus(200);
    } catch (error) {
        console.error("Telegram webhook error:", error);
        res.sendStatus(500);
    }
}
