import { AuthSessionService } from "./authSessions"
import { AccountService } from "./accountService"
import { LoginAttemptService } from "./loginAttemptsService"
import Database from "better-sqlite3"

export const AuthSessionServiceInstance = new AuthSessionService(new Database("./database.db"))
export const AccountServiceInstance = new AccountService(new Database("./database.db"))
export const LoginAttemptServiceInstance = new LoginAttemptService(new Database("./database.db"))