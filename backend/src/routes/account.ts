import { AccountController } from "../controllers/new/accountController";
import { Router } from 'express';

const router = Router();
const accountController = new AccountController();

router.get('/all', accountController.getAllAccounts.bind(accountController));

export default router;
