import { Request, Response } from "express";
import db from "../db/sqlite";
import { v4 as uuidv4 } from "uuid";
import { Account } from "../types/db";
import { getAccountByUid } from "./utils";

export class GroupController { 

    async getAll(req: Request, res: Response) {
        try {
            const groups = db.prepare("SELECT * FROM groups").all();
            res.json(groups);
        } catch (error: any) {
            res.status(500).json({ error: "Ошибка при получении групп" });
        }
    }

    private async connectAccountToGroup(group_id : number, account_id : number) {
        try {
            if (group_id && account_id) {
                console.log(group_id, account_id)
                const stmt = db.prepare(`
                    INSERT INTO group_links (group_id, account_id)
                    VALUES (?, ?)
                `);
                stmt.run(group_id, account_id);
                }
        } catch (error: any) {}
    }
    
    async createGroup(req: Request, res: Response) {
        try {
            const {
                owner_uid,
                encrypted_master_key,
                countStudents,
                subgroups,
                owner_password_hash,
            } = req.body;

            if (!owner_uid || !encrypted_master_key || !countStudents || !subgroups || !owner_password_hash) {
                res.status(400).json({
                    error: "Все поля обязательны для создания группы",
                });
            }

            const group_uid = uuidv4();
            const now = new Date().toISOString();

            const account = await getAccountByUid(owner_uid);

            const stmt = db.prepare(`
                INSERT INTO groups 
                (group_uid, encrypted_group_key, schedule_read_token, schedule_write_token, owner_password_hash, owner_id, created_at, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1)
            `);

            if (account) {
                const result = stmt.run(
                    group_uid,
                    encrypted_master_key,
                    "",
                    "",
                    owner_password_hash,
                    account.id,
                    now
                );

                this.connectAccountToGroup(Number(result.lastInsertRowid), account.id);
            }

            // if (countStudents>0) {
                
            // }

            

            res.status(201).json({
                success: true,
                group: {
                    uid: group_uid,
                    created_at: now,
                },
                message: "Аккаунт успешно создан",
            });
        } catch (error: any) {}
    }
}
