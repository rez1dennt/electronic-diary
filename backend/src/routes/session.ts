import { SessionController } from "../controllers/sessionController";
import { Router } from 'express';

const router = Router();
const authSessionController = new SessionController();

router.post('/check', authSessionController.check.bind(authSessionController));
// router.post('/checkSessionCode', authSessionController.checkSession_Code_UserID.bind(authSessionController));

router.get('/all', authSessionController.getAll.bind(authSessionController));

export default router;
