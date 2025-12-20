import { LoginAttemptController } from "../controllers/new/loginAttempsController";
import { Router } from 'express';

const router = Router();
const loginAttemptController = new LoginAttemptController();

router.get('/all', loginAttemptController.getAll.bind(loginAttemptController));

router.post('/checkConfirm', loginAttemptController.checkConfirmedToken.bind(loginAttemptController));

export default router;
