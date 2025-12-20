// db.js

// Имя базы данных и её версия
const DB_NAME = 'secure_vault'
const DB_VERSION = 1

// ===== Открытие базы данных =====
export function openDB() {
    return new Promise((resolve, reject) => {
        // Открываем IndexedDB с указанным именем и версией
        const request = indexedDB.open(DB_NAME, DB_VERSION)

        // Срабатывает, если база создаётся впервые или есть новая версия
        request.onupgradeneeded = () => {
            const db = request.result

            // Создаём objectStore для хранения ключей, если его нет
            if (!db.objectStoreNames.contains('keys')) {
                db.createObjectStore('keys')
            }

            // Создаём objectStore для хранения данных (например, зашифрованных оценок)
            if (!db.objectStoreNames.contains('data')) {
                db.createObjectStore('data')
            }
        }

        // Успешное открытие базы
        request.onsuccess = () => resolve(request.result)

        // Ошибка при открытии
        request.onerror = () => reject(request.error)
    })
}

// ===== Вспомогательная функция для транзакций =====
function withStore(storeName, mode, callback) {
    return openDB().then(db => {
        return new Promise((resolve, reject) => {
            // Создаём транзакцию на чтение или запись
            const tx = db.transaction(storeName, mode)
            const store = tx.objectStore(storeName)

            // Вызываем callback с objectStore
            const result = callback(store)

            // Когда транзакция успешно завершена
            tx.oncomplete = () => resolve(result)

            // Если произошла ошибка в транзакции
            tx.onerror = () => reject(tx.error)
        })
    })
}

// ===== Основные методы работы с базой =====
export const DatabaseManager = {
    // Получить значение по ключу из указанного objectStore
    get(store, key) {
        return withStore(store, 'readonly', s =>
            new Promise(res => {
                const req = s.get(key)
                req.onsuccess = () => res(req.result) // возвращаем результат
            })
        )
    },

    // Сохранить значение под ключом в указанном objectStore
    set(store, key, value) {
        return withStore(store, 'readwrite', s => s.put(value, key))
    },

    // Удалить значение по ключу из указанного objectStore
    delete(store, key) {
        return withStore(store, 'readwrite', s => s.delete(key))
    },

    // Очистить весь objectStore
    clear(store) {
        return withStore(store, 'readwrite', s => s.clear())
    }
}
