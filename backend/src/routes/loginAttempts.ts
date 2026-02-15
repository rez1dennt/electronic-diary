import { LoginAttemptController } from "../controllers/loginAttempsController";
import { Router } from 'express';

const router = Router();
const loginAttemptController = new LoginAttemptController();

router.get('/all', loginAttemptController.getAll.bind(loginAttemptController));

router.post('/checkAttempt', loginAttemptController.checkConfirmedToken.bind(loginAttemptController));
router.post('/new', loginAttemptController.createAttempt.bind(loginAttemptController));
router.post('/checkCode', loginAttemptController.checkCodeWithBind.bind(loginAttemptController));

export default router;
