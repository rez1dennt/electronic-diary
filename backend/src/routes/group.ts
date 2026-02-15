import { GroupController } from '../controllers/groupController';
import { Router } from 'express';
import { groupAccessMiddleware } from '../middleware/groupMiddleware';

const router = Router();
const routerScoped = Router();
const groupController = new GroupController();

// Все основные маршруты ПРЕЖДЕ middleware
router.post('/createGroup', groupController.createGroup.bind(groupController));
router.post('/all', groupController.getAllGroupsUID.bind(groupController));
router.post('/groups', groupController.getGroupList.bind(groupController));

// scoped routes - с :id
routerScoped.post('/getPublic', groupController.getGroupPublicData.bind(groupController))
routerScoped.post('/getStudentUid', groupController.getAllStudentRecordsUIDs.bind(groupController))

// Dev routes
router.get('/getAll', groupController.getAll.bind(groupController));
router.get('/getAllStudents', groupController.getAllStudents.bind(groupController));

// Middleware ДОЛЖЕН быть ПОСЛЕ всех конкретных маршрутов
router.use('/:id', groupAccessMiddleware('id'), routerScoped);

export default router;
