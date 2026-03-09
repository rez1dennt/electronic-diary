import mysql from 'mysql2/promise';
import { AuthSessionService } from "./authSessions";
import { AccountService } from "./accountService";
import { LoginAttemptService } from "./loginAttemptsService";
import { GroupService } from "./groupService";
import { InviteService } from "./inviteService";
import { GradesService } from './gradesService';
import pool from "./db"
import { DisciplineService } from './disciplineService';
import { DocumentService } from './documentService';

export const AuthSessionServiceInstance = new AuthSessionService(pool);
export const AccountServiceInstance = new AccountService(pool);
export const LoginAttemptServiceInstance = new LoginAttemptService(pool);
export const GroupServiceInstance = new GroupService(pool);
export const InviteServiceInstance = new InviteService(pool);
export const GradesServiceInstance = new GradesService(pool);
export const DisciplineServiceInstance = new DisciplineService(pool);
export const DocumentServiceInstance = new DocumentService(pool);
