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
	// Читаем схему
    let schema = fs.readFileSync(SCHEMA_PATH, 'utf8');

    // BOOLEAN → INTEGER (везде)
    schema = schema.replace(/\bBOOLEAN\b/gi, 'INTEGER');

    // Выполняем SQL команды
    console.log('📝 Executing schema...');
    db.exec(schema);

	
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