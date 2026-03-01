// gradesService.ts
import { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { Grade } from "../types";
import { generateUUID } from "./cryptoService";

export class GradesService {
    private db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    /**
     * Добавляем ОДНУ оценку
     */
    async addGrade(
        group_id: number,
        created_by: number,
        student_id: number,
        discipline_id: number,
        date: string,
        grade_type: 1 | 2 | 3 | 4 | 5,
        grade_value: number,
    ): Promise<boolean> {
        try {
            const sql = `
            INSERT INTO grades
            (group_id, grade_uid, student_id, discipline_id, grade_value, grade_type, date, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

            await this.db.query<ResultSetHeader>(sql, [
                group_id,
                generateUUID(),
                student_id,
                discipline_id,
                grade_value,
                grade_type,
                date,
                created_by,
                new Date(),
            ]);

            return true;
        } catch (err) {
            console.error("Error adding grade:", err);
            return false;
        }
    }

    /**
     * Получаем оценки по студенту с фильтрами
     */
    async getGrades(params: {
        student_id?: number;
        group_id?: number,
        discipline_id?: number;
        date?: string;
        start_date?: string;
        end_date?: string;
        limit?: number; // сколько строк вернуть
        offset?: number; // с какого смещения
    }): Promise<Grade[]> {
        const conn = await this.db.getConnection();

        try {
            const sqlParts: string[] = [];
            const values: any[] = [];

            let sql = `SELECT * FROM grades`;

            if (params.student_id) {
                sqlParts.push(`student_id = ?`);
                values.push(params.student_id);
            }

            if (params.group_id) {
                sqlParts.push(`group_id = ?`);
                values.push(params.group_id);
            }

            if (params.discipline_id) {
                sqlParts.push(`discipline_id = ?`);
                values.push(params.discipline_id);
            }

            if (params.date) {
                sqlParts.push(`date = ?`);
                values.push(params.date);
            } else {
                if (params.start_date) {
                    sqlParts.push(`date >= ?`);
                    values.push(params.start_date);
                }
                if (params.end_date) {
                    sqlParts.push(`date <= ?`);
                    values.push(params.end_date);
                }
            }

            if (sqlParts.length) {
                sql += ` WHERE ` + sqlParts.join(" AND ");
            }

            sql += ` ORDER BY date DESC, created_at DESC`;

            // 🔹 поддержка лимита и смещения
            if (params.limit) {
                sql += ` LIMIT ?`;
                values.push(params.limit);
            }
            if (params.offset) {
                sql += ` OFFSET ?`;
                values.push(params.offset);
            }

            const [rows] = await conn.query<RowDataPacket[]>(sql, values);

            // Не трогаем объект Date, просто приводим к строке напрямую:
            return rows.map((r) => ({
              ...r,
              date:
                r.date.toISOString?.().slice(0, 10) ||
                r.date.toString().slice(0, 10),
            })) as Grade[];
        } catch (err) {
            console.error("Error fetching grades:", err);
            return [];
        } finally {
            conn.release();
        }
    }
}
