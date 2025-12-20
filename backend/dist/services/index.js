"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptServiceInstance = exports.AccountServiceInstance = exports.AuthSessionServiceInstance = void 0;
const authSessions_1 = require("./authSessions");
const accountService_1 = require("./accountService");
const loginAttemptsService_1 = require("./loginAttemptsService");
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
exports.AuthSessionServiceInstance = new authSessions_1.AuthSessionService(new better_sqlite3_1.default("./database.db"));
exports.AccountServiceInstance = new accountService_1.AccountService(new better_sqlite3_1.default("./database.db"));
exports.LoginAttemptServiceInstance = new loginAttemptsService_1.LoginAttemptService(new better_sqlite3_1.default("./database.db"));
