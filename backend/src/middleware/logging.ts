import { Request, Response, NextFunction } from 'express';

// Middleware для логирования запросов
const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Логируем входящий запрос
    console.log('\n=== ВХОДЯЩИЙ ЗАПРОС ===');
    console.log(`📨 Метод: ${req.method}`);
    console.log(`🌐 URL: ${req.originalUrl}`);
    console.log(`📊 Query:`, req.query);
    console.log(`📝 Body:`, req.body);
    console.log(`👤 IP: ${req.ip || req.socket.remoteAddress}`);
    console.log(`📦 User-Agent: ${req.headers['user-agent']?.substring(0, 80)}...`);
    console.log(`🔑 Auth Header: ${req.headers.authorization ? 'Да' : 'Нет'}`);
    
    // Перехватываем метод send для логирования ответа
    const originalSend = res.send;
    res.send = function(body: any): Response {
        const processingTime = Date.now() - startTime;
        
        console.log('\n=== ОТВЕТ ===');
        console.log(`⏱️  Время обработки: ${processingTime}ms`);
        console.log(`📊 Код статуса: ${res.statusCode}`);
        console.log(`📦 Тело ответа:`, 
            typeof body === 'string' 
                ? body.substring(0, 200) + (body.length > 200 ? '...' : '')
                : JSON.stringify(body).substring(0, 200)
        );
        console.log(`=== КОНЕЦ ЗАПРОСА ===\n`);
        
        return originalSend.call(this, body);
    };
    
    next();
};

export default requestLogger;