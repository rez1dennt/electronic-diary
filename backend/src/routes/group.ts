import { GroupController } from '../controllers/groupController';
import { Router } from 'express';
import { groupAccessMiddleware } from '../middleware/groupMiddleware';
import { DisciplineController } from '../controllers/disciplineController';
import { GradesController } from '../controllers/gradesController';
import { DocumentController } from '../controllers/documentController';

const router = Router();
const routerScoped = Router();
const groupController = new GroupController();
const disciplineController = new DisciplineController();
const gradesController = new GradesController();
const documentsController = new DocumentController();

// Все основные маршруты ПРЕЖДЕ middleware
router.post('/new', groupController.createGroup.bind(groupController));
router.post('/get', groupController.getGroupList.bind(groupController));
router.post(
    "/disciplines/public",
    disciplineController.getAll.bind(disciplineController),
);

// scoped routes - с :id
// routerScoped.post('/getPublic', groupController.getGroupPublicData.bind(groupController))
routerScoped.post('/getStudents', groupController.getAllStudentRecordsUIDs.bind(groupController))
routerScoped.post("/check", groupController.checkInGroup.bind(groupController));

// DOCUMENTS
routerScoped.post(
    "/documents/get",
    documentsController.get.bind(documentsController),
);

routerScoped.post(
    "/documents/new",
    documentsController.create.bind(documentsController),
);

routerScoped.post(
    "/documents/remove",
    documentsController.delete.bind(documentsController),
);

routerScoped.post(
    "/documents/approve",
    documentsController.approve.bind(documentsController),
);

routerScoped.post(
    "/documents/change",
    documentsController.changeDates.bind(documentsController),
);

// DISCIPLINES
routerScoped.post(
    "/disciplines/add",
    disciplineController.addToGroup.bind(disciplineController),
);

routerScoped.post(
    "/disciplines/get",
    disciplineController.getDisciplines.bind(disciplineController),
);

// GRADES
routerScoped.post(
    "/grades/new",
    gradesController.newGrades.bind(gradesController),
);

routerScoped.post(
    "/grades/get",
    gradesController.getGrades.bind(gradesController),
);

// Middleware ДОЛЖЕН быть ПОСЛЕ всех конкретных маршрутов
router.use('/:id', groupAccessMiddleware('id'), routerScoped);

export default router;
