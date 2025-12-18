// ============================================
// СИСТЕМА УВЕДОМЛЕНИЙ О НОВЫХ ВХОДАХ
// ============================================

import axios from 'axios';
import { Database } from 'better-sqlite3';
import { AccountProvider, NewLoginNotification } from '../types/auth';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

// ============================================
// 1. ОТПРАВКА УВЕДОМЛЕНИЯ ЧЕРЕЗ TELEGRAM
// ============================================
export async function sendTelegramNotification(
	chatId: string,
	message: string
): Promise<boolean> {
	if (!TELEGRAM_BOT_TOKEN) {
		console.warn('Telegram bot token not configured');
		return false;
	}
	
	try {
		await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
			chat_id: chatId,
			text: message,
			parse_mode: 'HTML',
		});
		return true;
	} catch (error) {
		console.error('Error sending Telegram notification:', error);
		return false;
	}
}

// ============================================
// 2. ФОРМАТИРОВАНИЕ СООБЩЕНИЯ О ВХОДЕ
// ============================================
function formatLoginMessage(notification: NewLoginNotification): string {
	const { username, login_method, ip, device, location, timestamp } = notification;
	
	const methodEmoji: Record<string, string> = {
		password: '🔑',
		telegram: '✈️',
		vk: '🔵',
		google: '🌐',
	};
	
	const emoji = methodEmoji[login_method] || '🔐';
	
	let message = `${emoji} <b>Новый вход в аккаунт</b>\n\n`;
	message += `👤 <b>Аккаунт:</b> ${username}\n`;
	message += `🔓 <b>Метод:</b> ${login_method}\n`;
	message += `📱 <b>Устройство:</b> ${device}\n`;
	message += `🌐 <b>IP:</b> ${ip}\n`;
	
	if (location) {
		message += `📍 <b>Локация:</b> ${location}\n`;
	}
	
	message += `🕐 <b>Время:</b> ${new Date(timestamp).toLocaleString('ru-RU')}\n\n`;
	message += `Если это были не вы, немедленно измените пароль!`;
	
	return message;
}

// ============================================
// 3. ОТПРАВКА УВЕДОМЛЕНИЯ О НОВОМ ВХОДЕ
// ============================================
export async function notifyNewLogin(
	db: Database,
	accountId: number,
	notification: NewLoginNotification
): Promise<void> {
	try {
		// Получаем все привязанные Telegram аккаунты
		const providers = db
			.prepare(
				'SELECT * FROM account_providers WHERE account_id = ? AND platform_name = ?'
			)
			.all(accountId, 'telegram') as AccountProvider[];
		
		if (providers.length === 0) {
			console.log(`No Telegram providers found for account ${accountId}`);
			return;
		}
		
		const message = formatLoginMessage(notification);
		
		// Отправляем уведомление всем привязанным Telegram аккаунтам
		for (const provider of providers) {
			const chatId = provider.platform_user_id;
			const sent = await sendTelegramNotification(chatId, message);
			
			if (sent) {
				console.log(`Login notification sent to Telegram chat ${chatId}`);
			}
		}
	} catch (error) {
		console.error('Error in notifyNewLogin:', error);
		// Не прерываем процесс входа, даже если уведомление не отправлено
	}
}

// ============================================
// 4. ПРОВЕРКА ПОДОЗРИТЕЛЬНОЙ АКТИВНОСТИ
// ============================================
export interface SuspiciousActivity {
	isSuspicious: boolean;
	reasons: string[];
}

export function checkSuspiciousActivity(
	db: Database,
	accountId: number,
	currentIp: string,
	currentDevice: string
): SuspiciousActivity {
	const reasons: string[] = [];
	
	try {
		// Получаем последние 10 успешных входов
		const recentLogins = db
			.prepare(`
                SELECT ip_address, device_info, created_at
                FROM login_logs
                WHERE account_id = ? AND success = 1
                ORDER BY created_at DESC
                LIMIT 10
            `)
			.all(accountId) as Array<{
			ip_address: string;
			device_info: string;
			created_at: string;
		}>;
		
		if (recentLogins.length === 0) {
			// Первый вход - не подозрительно
			return { isSuspicious: false, reasons: [] };
		}
		
		// Проверка 1: Новый IP
		const knownIps = new Set(recentLogins.map((l) => l.ip_address));
		if (!knownIps.has(currentIp)) {
			reasons.push('Вход с нового IP адреса');
		}
		
		// Проверка 2: Новое устройство
		const knownDevices = new Set(recentLogins.map((l) => l.device_info));
		if (!knownDevices.has(currentDevice)) {
			reasons.push('Вход с нового устройства');
		}
		
		// Проверка 3: Быстрая смена IP (менее 5 минут)
		if (recentLogins.length > 0) {
			const lastLogin = recentLogins[0];
			const lastLoginTime = new Date(lastLogin.created_at).getTime();
			const timeDiff = Date.now() - lastLoginTime;
			
			if (timeDiff < 5 * 60 * 1000 && lastLogin.ip_address !== currentIp) {
				reasons.push('Быстрая смена IP адреса');
			}
		}
		
		// Проверка 4: Много неудачных попыток недавно
		const failedAttempts = db
			.prepare(`
                SELECT COUNT(*) as count
                FROM login_logs
                WHERE account_id = ? AND success = 0
                AND created_at > datetime('now', '-1 hour')
            `)
			.get(accountId) as { count: number };
		
		if (failedAttempts.count >= 3) {
			reasons.push('Несколько неудачных попыток входа за последний час');
		}
		
		return {
			isSuspicious: reasons.length > 0,
			reasons,
		};
	} catch (error) {
		console.error('Error checking suspicious activity:', error);
		return { isSuspicious: false, reasons: [] };
	}
}

// ============================================
// 5. РАСШИРЕННОЕ УВЕДОМЛЕНИЕ ПРИ ПОДОЗРИТЕЛЬНОЙ АКТИВНОСТИ
// ============================================
export async function notifyWithSuspiciousCheck(
	db: Database,
	accountId: number,
	notification: NewLoginNotification
): Promise<void> {
	try {
		const suspiciousCheck = checkSuspiciousActivity(
			db,
			accountId,
			notification.ip,
			notification.device
		);
		
		if (suspiciousCheck.isSuspicious) {
			// Добавляем предупреждение в сообщение
			const baseMessage = formatLoginMessage(notification);
			const warningMessage =
				baseMessage +
				'\n\n⚠️ <b>ВНИМАНИЕ!</b>\n' +
				suspiciousCheck.reasons.map((r) => `• ${r}`).join('\n');
			
			// Получаем Telegram провайдеры
			const providers = db
				.prepare(
					'SELECT * FROM account_providers WHERE account_id = ? AND platform_name = ?'
				)
				.all(accountId, 'telegram') as AccountProvider[];
			
			for (const provider of providers) {
				await sendTelegramNotification(provider.platform_user_id, warningMessage);
			}
		} else {
			// Обычное уведомление
			await notifyNewLogin(db, accountId, notification);
		}
	} catch (error) {
		console.error('Error in notifyWithSuspiciousCheck:', error);
	}
}

// ============================================
// 6. TELEGRAM BOT КОМАНДЫ (опционально)
// ============================================

/*
Можно добавить Telegram бота с командами:

/start - Приветствие и инструкции
/sessions - Показать активные сессии
/logout_all - Выйти из всех сессий кроме текущей
/alerts_on - Включить уведомления о входах
/alerts_off - Выключить уведомления о входах

Для этого нужно:
1. Создать webhook для бота
2. Обрабатывать команды
3. Хранить настройки уведомлений в БД
*/