// ============================================
// КЛИЕНТСКАЯ КРИПТОГРАФИЯ (WEB CRYPTO API)
// ============================================

// 1. КОНСТАНТЫ
export const VALIDATION_STRING = "ACCOUNT_KEY_VALID";

// ============================================
// 2. ВАЛИДАЦИЯ ПАРОЛЯ
// ============================================
export function validatePassword(password) {
	const errors = [];
	
	// Минимум 8 символов
	if (password.length < 8) {
		errors.push("Пароль должен быть минимум 8 символов");
	}
	
	// Минимум 1 цифра
	if (!/\d/.test(password)) {
		errors.push("Пароль должен содержать хотя бы одну цифру");
	}
	
	// Минимум 1 специальный символ
	if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
		errors.push("Пароль должен содержать хотя бы один специальный символ");
	}
	
	return {
		valid: errors.length === 0,
		errors: errors
	};
}

// Визуальная оценка силы пароля
export function getPasswordStrength(password) {
	let strength = 0;
	
	if (password.length >= 8) strength++;
	if (password.length >= 12) strength++;
	if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
	if (/\d/.test(password)) strength++;
	if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
	if (password.length >= 16) strength++;
	
	const levels = ['Очень слабый', 'Слабый', 'Средний', 'Хороший', 'Сильный', 'Очень сильный'];
	const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981'];
	
	return {
		score: strength,
		level: levels[strength] || levels[0],
		color: colors[strength] || colors[0],
		percentage: (strength / 6) * 100
	};
}

// ============================================
// 3. ГЕНЕРАЦИЯ КЛЮЧЕЙ
// ============================================

// Генерация главного ключа аккаунта (32 байта = 256 бит)
export function generateAccountKey() {
	const array = new Uint8Array(32);
	crypto.getRandomValues(array);
	return btoa(String.fromCharCode(...array));
}

// Генерация соли для шифрования
export function generateSalt(username) {
	const random = new Uint8Array(16);
	crypto.getRandomValues(random);
	const randomStr = btoa(String.fromCharCode(...random));
	return `${username}_${randomStr}_${Date.now()}`;
}

// ============================================
// 4. ДЕРИВАЦИЯ КЛЮЧА ИЗ ПАРОЛЯ (PBKDF2)
// ============================================
export async function deriveKey(password, salt) {
	const encoder = new TextEncoder();
	
	// Конвертируем пароль в байты
	const passwordBuffer = encoder.encode(password);
	
	// Импортируем пароль как базовый ключ
	const baseKey = await crypto.subtle.importKey(
		'raw',
		passwordBuffer,
		'PBKDF2',
		false,
		['deriveKey']
	);
	
	// Деривируем AES ключ из пароля
	const derivedKey = await crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: encoder.encode(salt),
			iterations: 100000, // 100k итераций для безопасности
			hash: 'SHA-256'
		},
		baseKey,
		{ name: 'AES-GCM', length: 256 }, // AES-256
		false,
		['encrypt', 'decrypt']
	);
	
	return derivedKey;
}

// ============================================
// 5. ШИФРОВАНИЕ ДАННЫХ (AES-GCM)
// ============================================
export async function encryptData(text, password, salt) {
	try {
		// Деривируем ключ из пароля
		const key = await deriveKey(password, salt);
		
		// Генерируем случайный IV (инициализационный вектор)
		const iv = crypto.getRandomValues(new Uint8Array(12));
		
		// Конвертируем текст в байты
		const data = new TextEncoder().encode(text);
		
		// Шифруем
		const encrypted = await crypto.subtle.encrypt(
			{ name: 'AES-GCM', iv },
			key,
			data
		);
		
		// Объединяем IV и зашифрованные данные
		const result = new Uint8Array(iv.length + encrypted.byteLength);
		result.set(iv, 0);
		result.set(new Uint8Array(encrypted), iv.length);
		
		// Конвертируем в Base64
		return btoa(String.fromCharCode(...result));
	} catch (error) {
		console.error('Encryption error:', error);
		throw new Error('Ошибка шифрования данных');
	}
}

// ============================================
// 6. РАСШИФРОВКА ДАННЫХ (AES-GCM)
// ============================================
export async function decryptData(encryptedBase64, password, salt) {
	try {
		// Декодируем из Base64
		const encryptedData = Uint8Array.from(
			atob(encryptedBase64),
			c => c.charCodeAt(0)
		);
		
		// Разделяем IV и данные
		const iv = encryptedData.slice(0, 12);
		const data = encryptedData.slice(12);
		
		// Деривируем ключ из пароля
		const key = await deriveKey(password, salt);
		
		// Расшифровываем
		const decrypted = await crypto.subtle.decrypt(
			{ name: 'AES-GCM', iv },
			key,
			data
		);
		
		// Конвертируем из байтов в строку
		return new TextDecoder().decode(decrypted);
	} catch (error) {
		console.error('Decryption error:', error);
		throw new Error('Неверный пароль или поврежденные данные');
	}
}

// ============================================
// 7. ПРОВЕРКА ПАРОЛЯ (через расшифровку VALIDATION_STRING)
// ============================================
export async function verifyPassword(password, encryptedValidation, salt) {
	try {
		const decrypted = await decryptData(encryptedValidation, password, salt);
		return decrypted === VALIDATION_STRING;
	} catch (error) {
		return false;
	}
}

// ============================================
// 8. РАБОТА С ACCOUNT KEY В SESSION STORAGE
// ============================================

const STORAGE_KEY = 'account_key';

// Сохранить account_key в памяти (sessionStorage)
export function saveAccountKey(accountKey) {
	try {
		sessionStorage.setItem(STORAGE_KEY, accountKey);
		return true;
	} catch (error) {
		console.error('Error saving account key:', error);
		return false;
	}
}

// Получить account_key из памяти
export function getAccountKey() {
	try {
		return sessionStorage.getItem(STORAGE_KEY);
	} catch (error) {
		console.error('Error getting account key:', error);
		return null;
	}
}

// Удалить account_key из памяти
export function clearAccountKey() {
	try {
		sessionStorage.removeItem(STORAGE_KEY);
		return true;
	} catch (error) {
		console.error('Error clearing account key:', error);
		return false;
	}
}

// Проверить наличие account_key
export function hasAccountKey() {
	return getAccountKey() !== null;
}

// ============================================
// 9. ПОЛНЫЙ FLOW РЕГИСТРАЦИИ
// ============================================
export async function prepareRegistrationData(username, password, providerData) {
	try {
		// 1. Валидация пароля
		const validation = validatePassword(password);
		if (!validation.valid) {
			throw new Error(validation.errors[0]);
		}
		
		// 2. Генерация ключей
		const accountKey = generateAccountKey();
		const salt = generateSalt(username);
		
		// 3. Шифрование account_key и validation string
		const encryptedAccountKey = await encryptData(accountKey, password, salt);
		const encryptedValidation = await encryptData(VALIDATION_STRING, password, salt);
		
		// 4. Формирование данных для отправки
		return {
			username,
			encrypted_account_key: encryptedAccountKey,
			encrypted_validation: encryptedValidation,
			salt,
			provider_data: providerData,
			// Сохраняем account_key для немедленного использования
			account_key: accountKey
		};
	} catch (error) {
		console.error('Error preparing registration data:', error);
		throw error;
	}
}

// ============================================
// 10. ПОЛНЫЙ FLOW ВХОДА ПО ПАРОЛЮ
// ============================================
export async function processPasswordLogin(username, password, serverData) {
	try {
		const { encrypted_account_key, encrypted_validation, salt } = serverData;
		
		// 1. Проверяем пароль через validation string
		const isValid = await verifyPassword(password, encrypted_validation, salt);
		
		if (!isValid) {
			throw new Error('Неверный пароль');
		}
		
		// 2. Расшифровываем account_key
		const accountKey = await decryptData(encrypted_account_key, password, salt);
		
		// 3. Сохраняем в sessionStorage
		saveAccountKey(accountKey);
		
		return {
			success: true,
			account_key: accountKey
		};
	} catch (error) {
		console.error('Error processing password login:', error);
		throw error;
	}
}

// ============================================
// 11. УТИЛИТЫ ДЛЯ ШИФРОВАНИЯ ДАННЫХ ГРУПП
// ============================================

// Шифрование данных оценки студента
export async function encryptGradeKey(gradeKey) {
	const accountKey = getAccountKey();
	
	if (!accountKey) {
		throw new Error('Account key не найден. Пожалуйста, войдите снова.');
	}
	
	// Используем account_key как пароль, генерируем простую соль
	const salt = 'grade_encryption_salt';
	
	return await encryptData(gradeKey, accountKey, salt);
}

// Расшифровка данных оценки студента
export async function decryptGradeKey(encryptedGradeKey) {
	const accountKey = getAccountKey();
	
	if (!accountKey) {
		throw new Error('Account key не найден. Пожалуйста, войдите снова.');
	}
	
	const salt = 'grade_encryption_salt';
	
	return await decryptData(encryptedGradeKey, accountKey, salt);
}

// ============================================
// 12. ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ СОВМЕСТИМОСТИ
// ============================================

// Алиас для encryptData (для обратной совместимости)
export const encryptWithPassword = encryptData;

// Хеширование пароля (SHA-256)
export async function hashPassword(password, customSalt = null) {
	try {
		const salt = customSalt || generateSalt('password_hash');
		const encoder = new TextEncoder();
		const passwordBuffer = encoder.encode(password + salt);
		
		// Используем SHA-256 для хеширования
		const hashBuffer = await crypto.subtle.digest('SHA-256', passwordBuffer);
		const hashArray = Array.from(new Uint8Array(hashBuffer));
		const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
		
		return {
			hash: hashHex,
			salt: salt
		};
	} catch (error) {
		console.error('Error hashing password:', error);
		throw error;
	}
}

// ============================================
// 13. ЭКСПОРТ ВСЕХ ФУНКЦИЙ
// ============================================

export default {
	// Валидация
	validatePassword,
	getPasswordStrength,
	
	// Генерация ключей
	generateAccountKey,
	generateSalt,
	
	// Шифрование/расшифровка
	encryptData,
	decryptData,
	verifyPassword,
	encryptWithPassword, // Алиас для обратной совместимости
	
	// Хеширование
	hashPassword,
	
	// Хранение ключей
	saveAccountKey,
	getAccountKey,
	clearAccountKey,
	hasAccountKey,
	
	// Flow'ы
	prepareRegistrationData,
	processPasswordLogin,
	
	// Шифрование данных групп
	encryptGradeKey,
	decryptGradeKey,
	
	// Константы
	VALIDATION_STRING
};