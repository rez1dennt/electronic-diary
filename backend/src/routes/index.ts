import { Router } from 'express';
import authRoutes from './auth';
import groupRoutes from './group';
// Импортируем другие роутеры по мере создания
// import groupRoutes from './groupRoutes';
// import gradeRoutes from './gradeRoutes';

const router = Router();

// Основные маршруты
router.use('/auth', authRoutes);
router.use('/group', groupRoutes);
// router.use('/groups', groupRoutes);
// router.use('/grades', gradeRoutes);

// Маршрут для проверки здоровья сервера
router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;