"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InviteServiceInstance = exports.GroupServiceInstance = exports.LoginAttemptServiceInstance = exports.AccountServiceInstance = exports.AuthSessionServiceInstance = void 0;
const authSessions_1 = require("./authSessions");
const accountService_1 = require("./accountService");
const loginAttemptsService_1 = require("./loginAttemptsService");
const groupService_1 = require("./groupService");
const inviteService_1 = require("./inviteService");
const db_1 = __importDefault(require("./db"));
exports.AuthSessionServiceInstance = new authSessions_1.AuthSessionService(db_1.default);
exports.AccountServiceInstance = new accountService_1.AccountService(db_1.default);
exports.LoginAttemptServiceInstance = new loginAttemptsService_1.LoginAttemptService(db_1.default);
exports.GroupServiceInstance = new groupService_1.GroupService(db_1.default);
exports.InviteServiceInstance = new inviteService_1.InviteService(db_1.default);
