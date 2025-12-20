import { AuthSessionController } from "../controllers/new/authController";
import { Router } from 'express';

const router = Router();
const authSessionController = new AuthSessionController();

router.post('/checkSession', authSessionController.checkSession.bind(authSessionController));
router.post('/checkSessionCode', authSessionController.checkSession_Code_UserID.bind(authSessionController));

router.get('/all', authSessionController.getAll.bind(authSessionController));

export default router;
