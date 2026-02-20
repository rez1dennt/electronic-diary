import { GroupController } from '../controllers/groupController';
import { Router } from 'express';
import { groupAccessMiddleware } from '../middleware/groupMiddleware';

const router = Router();
const routerScoped = Router();
const groupController = new GroupController();

// Все основные маршруты ПРЕЖДЕ middleware
router.post('/new', groupController.createGroup.bind(groupController));
router.post('/get', groupController.getGroupList.bind(groupController));

// scoped routes - с :id
// routerScoped.post('/getPublic', groupController.getGroupPublicData.bind(groupController))
routerScoped.post('/getStudents', groupController.getAllStudentRecordsUIDs.bind(groupController))
routerScoped.post("/check", groupController.checkInGroup.bind(groupController));

// Middleware ДОЛЖЕН быть ПОСЛЕ всех конкретных маршрутов
router.use('/:id', groupAccessMiddleware('id'), routerScoped);

export default router;
