"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const groupController_1 = require("../controllers/groupController");
const express_1 = require("express");
const groupMiddleware_1 = require("../middleware/groupMiddleware");
const router = (0, express_1.Router)();
const routerScoped = (0, express_1.Router)();
const groupController = new groupController_1.GroupController();
// Все основные маршруты ПРЕЖДЕ middleware
router.post('/createGroup', groupController.createGroup.bind(groupController));
router.post('/all', groupController.getAllGroupsUID.bind(groupController));
// scoped routes - с :id
routerScoped.post('/getPublic', groupController.getGroupPublicData.bind(groupController));
routerScoped.post('/getStudentUid', groupController.getAllStudentRecordsUIDs.bind(groupController));
// Dev routes
router.get('/getAll', groupController.getAll.bind(groupController));
router.get('/getAllStudents', groupController.getAllStudents.bind(groupController));
// Middleware ДОЛЖЕН быть ПОСЛЕ всех конкретных маршрутов
router.use('/:id', (0, groupMiddleware_1.groupAccessMiddleware)('id'), routerScoped);
exports.default = router;
