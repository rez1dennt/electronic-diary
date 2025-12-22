import { GroupController } from '../controllers/groupController';
import { Router } from 'express';

const router = Router();
const groupController = new GroupController();

router.post('/createGroup', groupController.createGroup.bind(groupController));
router.post('/all', groupController.getAllGroupsUID.bind(groupController));
router.post('/getPublic', groupController.getGroupPublicData.bind(groupController));
// router.post('/addStudent', groupController.addEmptyStudentRecord.bind(groupController));
router.post('/getStudentUid', groupController.getAllStudentRecordsUIDs.bind(groupController));

router.get('/getAll', groupController.getAll.bind(groupController));

export default router;
