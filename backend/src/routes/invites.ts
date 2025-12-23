import { InviteController } from "../controllers/inviteController";
import { Router } from 'express';

const router = Router();
const inviteController = new InviteController();

router.get('/all', inviteController.getAll.bind(inviteController));

router.post('/new', inviteController.createInvite.bind(inviteController));
router.post('/check', inviteController.validateInvite.bind(inviteController));

export default router;
