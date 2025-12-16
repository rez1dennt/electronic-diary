// ============================================
// СКРИПТ ИНИЦИАЛИЗАЦИИ БАЗЫ ДАННЫХ
// ============================================

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Путь к файлу БД
const DB_PATH = process.env.DATABASE_PATH || './database.db';

// Путь к файлу схемы
const SCHEMA_PATH = path.join(__dirname, './schema.sql');

console.log('🗄️  Initializing database...');
console.log(`📂 Database file: ${DB_PATH}`);
console.log(`📄 Schema file: ${SCHEMA_PATH}`);

try {
	// Проверяем наличие файла схемы
	if (!fs.existsSync(SCHEMA_PATH)) {
		console.error(`❌ Schema file not found: ${SCHEMA_PATH}`);
		process.exit(1);
	}
	
	// Создаём или открываем БД
	const db = new Database(DB_PATH);
	
	// Включаем foreign keys
	db.pragma('foreign_keys = ON');
	
	console.log('✅ Database connection established');
	
	// Читаем схему
	const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
	
	// Выполняем SQL команды
	console.log('📝 Executing schema...');
	db.exec(schema);
	
	console.log('✅ Schema executed successfully');
	
	// Проверяем созданные таблицы
	const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table'
        ORDER BY name
    `).all();
	
	console.log('\n📊 Created tables:');
	tables.forEach(table => {
		const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get();
		console.log(`   - ${table.name} (${count.count} rows)`);
	});
	
	// Создаём тестового пользователя (опционально)
	if (process.argv.includes('--with-test-data')) {
		console.log('\n🧪 Creating test data...');
		
		const testAccount = {
			account_uid: '00000000-0000-0000-0000-000000000001',
			username: 'test_user',
			// Для тестирования: пароль "Test123!" зашифрованный фиктивными ключами
			encrypted_account_key: 'test_encrypted_key',
			encrypted_validation: 'test_encrypted_validation',
			salt: 'test_salt',
		};
		
		db.prepare(`
            INSERT INTO accounts (
                account_uid, username, encrypted_account_key,
                encrypted_validation, salt
            ) VALUES (?, ?, ?, ?, ?)
        `).run(
			testAccount.account_uid,
			testAccount.username,
			testAccount.encrypted_account_key,
			testAccount.encrypted_validation,
			testAccount.salt
		);
		
		console.log('✅ Test account created:');
		console.log(`   Username: ${testAccount.username}`);
		console.log(`   UID: ${testAccount.account_uid}`);
	}
	
	// Закрываем соединение
	db.close();
	
	console.log('\n✨ Database initialization completed successfully!\n');
} catch (error) {
	console.error('\n❌ Error initializing database:', error.message);
	console.error(error);
	process.exit(1);
}

// ============================================
// ИСПОЛЬЗОВАНИЕ:
// ============================================
/*

# Инициализация пустой БД:
node backend/src/db/init.js

# Инициализация с тестовыми данными:
node backend/src/db/init.js --with-test-data

# С указанием пути к БД:
DATABASE_PATH=./data/app.db node backend/src/db/init.js

*/