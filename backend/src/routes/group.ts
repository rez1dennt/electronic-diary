import { Router } from 'express';
import { GroupController } from '../controllers/groupController';

const router = Router();
const groupController = new GroupController();

// Маршруты аутентификации
router.post('/create', groupController.createGroup.bind(groupController));
router.get('/all', groupController.getAll.bind(groupController));

export default router;