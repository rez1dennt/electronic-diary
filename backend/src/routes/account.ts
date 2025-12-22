import { AccountController } from "../controllers/accountController";
import { Router } from 'express';

const router = Router();
const accountController = new AccountController();

router.get('/all', accountController.getAllAccounts.bind(accountController));

router.post('/createAccount', accountController.createAccount.bind(accountController));
router.post('/getDataBySession', accountController.getAccountDataBySessionToken.bind(accountController));

export default router;
