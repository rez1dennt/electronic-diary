import { Router } from 'express';
import authRoutes from './session';
import accountRoutes from './account';
import loginRoutes from './loginAttempts';
import groupRoutes from './group';
import invitrRoutes from './invites';
import { getAuthMiddleware } from '../middleware';
import { groupAccessMiddleware } from '../middleware/groupMiddleware';

const authMiddleware = getAuthMiddleware();
// Импортируем другие роутеры по мере создания
// import groupRoutes from './groupRoutes';
// import gradeRoutes from './gradeRoutes';

const router = Router();

// Основные маршруты
router.use('/session', authRoutes);
router.use('/account', authMiddleware, accountRoutes);
router.use('/attempt', loginRoutes);
router.use('/group', authMiddleware, groupRoutes);

router.use('/invites', authMiddleware, invitrRoutes);

router.use('/dev/groups', groupRoutes);
router.use('/dev/account', accountRoutes);
router.use('/dev/invites', invitrRoutes);
// router.use('/grades', gradeRoutes);

// Маршрут для проверки здоровья сервера
router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;