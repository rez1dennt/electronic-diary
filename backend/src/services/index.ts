import { AuthSessionService } from "./authSessions"
import { AccountService } from "./accountService"
import { LoginAttemptService } from "./loginAttemptsService"
import { GroupService } from "./groupService"
import { InviteService } from "./inviteService"
import Database from "better-sqlite3"

const db = new Database("./database.db")

export const AuthSessionServiceInstance = new AuthSessionService(db)
export const AccountServiceInstance = new AccountService(db)
export const LoginAttemptServiceInstance = new LoginAttemptService(db)
export const GroupServiceInstance = new GroupService(db)
export const InviteServiceInstance = new InviteService(db)