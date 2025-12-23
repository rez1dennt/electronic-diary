import { Router } from 'express';
import authRoutes from './auth';
import accountRoutes from './account';
import loginRoutes from './loginAttempts';
import telegramRoutes from './telegram';
import groupRoutes from './group';
import invitrRoutes from './invites';
// Импортируем другие роутеры по мере создания
// import groupRoutes from './groupRoutes';
// import gradeRoutes from './gradeRoutes';

const router = Router();

// Основные маршруты
router.use('/auth', authRoutes);
router.use('/account', accountRoutes);
router.use('/attempts', loginRoutes);
router.use('/telegram', telegramRoutes);
router.use('/group', groupRoutes);
router.use('/invites', invitrRoutes);
// router.use('/groups', groupRoutes);
// router.use('/grades', gradeRoutes);

// Маршрут для проверки здоровья сервера
router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;