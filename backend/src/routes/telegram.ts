// src/webhook/telegramWebhook.ts
import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import { telegramWebhook } from '../bots/telegram/telegram.webhook';

const router = express.Router();

// Telegram присылает JSON, поэтому нужен bodyParser
router.use(bodyParser.json());

router.post('/webhook', telegramWebhook);

export default router;
