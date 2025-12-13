import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();
const authController = new AuthController();

// Маршруты аутентификации
router.post('/check-email', authController.checkEmail.bind(authController));
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/get-salt', authController.getSalt.bind(authController));

router.get('/all', authController.all.bind(authController));



export default router;