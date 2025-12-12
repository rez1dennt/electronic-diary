const express = require("express");
const cors = require("cors");
const app = express();

// Разрешаем все запросы с фронта
app.use(cors());
app.use(express.json());

// 🔥 ТЕСТОВЫЙ API
app.get("/api/test", (req, res) => {
    res.json({
        message: "✅ Бэкенд работает!",
        timestamp: new Date().toLocaleString("ru-RU"),
        status: "OK",
        data: { version: "1.0", server: "Node.js/Express" },
    });
});

// Запуск сервера
const PORT = 5002;
app.listen(PORT, () => {
    console.log(`🔥 Сервер запущен: http://localhost:${PORT}`);
});
