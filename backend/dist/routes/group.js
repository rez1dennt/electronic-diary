"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const groupController_1 = require("../controllers/groupController");
const express_1 = require("express");
const groupMiddleware_1 = require("../middleware/groupMiddleware");
const disciplineController_1 = require("../controllers/disciplineController");
const gradesController_1 = require("../controllers/gradesController");
const documentController_1 = require("../controllers/documentController");
const router = (0, express_1.Router)();
const routerScoped = (0, express_1.Router)();
const groupController = new groupController_1.GroupController();
const disciplineController = new disciplineController_1.DisciplineController();
const gradesController = new gradesController_1.GradesController();
const documentsController = new documentController_1.DocumentController();
// Все основные маршруты ПРЕЖДЕ middleware
router.post('/new', groupController.createGroup.bind(groupController));
router.post('/get', groupController.getGroupList.bind(groupController));
router.post("/disciplines/public", disciplineController.getAll.bind(disciplineController));
// scoped routes - с :id
// routerScoped.post('/getPublic', groupController.getGroupPublicData.bind(groupController))
routerScoped.post('/getStudents', groupController.getAllStudentRecordsUIDs.bind(groupController));
routerScoped.post("/check", groupController.checkInGroup.bind(groupController));
// DOCUMENTS
routerScoped.post("/documents/get", documentsController.get.bind(documentsController));
routerScoped.post("/documents/new", documentsController.create.bind(documentsController));
routerScoped.post("/documents/remove", documentsController.delete.bind(documentsController));
routerScoped.post("/documents/approve", documentsController.approve.bind(documentsController));
routerScoped.post("/documents/change", documentsController.changeDates.bind(documentsController));
// DISCIPLINES
routerScoped.post("/disciplines/add", disciplineController.addToGroup.bind(disciplineController));
routerScoped.post("/disciplines/get", disciplineController.getDisciplines.bind(disciplineController));
// GRADES
routerScoped.post("/grades/new", gradesController.newGrades.bind(gradesController));
routerScoped.post("/grades/get", gradesController.getGrades.bind(gradesController));
// Middleware ДОЛЖЕН быть ПОСЛЕ всех конкретных маршрутов
router.use('/:id', (0, groupMiddleware_1.groupAccessMiddleware)('id'), routerScoped);
exports.default = router;
