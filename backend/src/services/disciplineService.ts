import { Pool, RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { GroupDiscipline, PublicDiscipline } from "../types";
import { generateUUID } from "./cryptoService";

export class DisciplineService {
    private db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    // =========================
    // PUBLIC DISCIPLINES
    // =========================

    async getAllPublic(): Promise<PublicDiscipline[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT id, name, description, category FROM public_disciplines",
            );
            return rows as PublicDiscipline[];
        } catch (err) {
            throw err;
        }
    }

    async findPublicByName(name: string): Promise<PublicDiscipline | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT id, name, description, category FROM public_disciplines WHERE name = ? LIMIT 1",
                [name],
            );
            return rows.length ? (rows[0] as PublicDiscipline) : null;
        } catch (err) {
            throw err;
        }
    }

    async findPublicById(id: number): Promise<PublicDiscipline | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT id, name, description, category FROM public_disciplines WHERE id = ? LIMIT 1",
                [id],
            );
            return rows.length ? (rows[0] as PublicDiscipline) : null;
        } catch (err) {
            throw err;
        }
    }

    async findPublicByCategory(category: string): Promise<PublicDiscipline[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT id, name, description, category FROM public_disciplines WHERE category = ?",
                [category],
            );
            return rows as PublicDiscipline[];
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // ADD TO GROUP
    // =========================

    // Привязка публичной дисциплины к группе
    async addToGroupPublicDiscipline(
        group_id: number,
        public_id: number,
    ): Promise<GroupDiscipline> {
        try {
            const discipline_uid = generateUUID();

            const [result] = await this.db.execute<ResultSetHeader>(
                `INSERT INTO group_disciplines 
                (group_id, discipline_ref, discipline_uid, name, description, is_active)
                VALUES (?, ?, ?, 'NULL', NULL, true)`,
                [group_id, public_id, discipline_uid],
            );

            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_disciplines WHERE id = ?",
                [result.insertId],
            );

            return rows[0] as GroupDiscipline;
        } catch (err) {
            throw err;
        }
    }

    // Создание приватной дисциплины для группы
    async addToGroupPrivateDiscipline(
        group_id: number,
        name: string,
        description?: string | null,
    ): Promise<GroupDiscipline> {
        try {
            const discipline_uid = generateUUID();

            const [result] = await this.db.execute<ResultSetHeader>(
                `INSERT INTO group_disciplines 
                (group_id, discipline_ref, discipline_uid, name, description, is_active)
                VALUES (?, NULL, ?, ?, ?, true)`,
                [group_id, discipline_uid, name, description || null],
            );

            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_disciplines WHERE id = ?",
                [result.insertId],
            );

            return rows[0] as GroupDiscipline;
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // GET GROUP DISCIPLINES
    // =========================

    async getDisciplines(group_id: number): Promise<any[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                `
                SELECT 
                    gd.discipline_uid,
                    COALESCE(pd.name, gd.name) AS name,
                    COALESCE(pd.description, gd.description) AS description,
                    pd.category AS category,
                    gd.hours_total,
                    gd.hours_lecture,
                    gd.hours_practice,
                    gd.is_active
                FROM group_disciplines gd
                LEFT JOIN public_disciplines pd 
                    ON gd.discipline_ref = pd.id
                WHERE gd.group_id = ?
                `,
                [group_id],
            );

            return rows;
        } catch (err) {
            throw err;
        }
    }

    async getByUID(group_id: number, discipline_uid: string) {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                `
            SELECT 
                gd.id,
                gd.group_id,
                gd.discipline_uid,
                gd.discipline_ref,
                gd.name AS private_name,
                gd.description AS private_description,
                gd.hours_total,
                gd.hours_lecture,
                gd.hours_practice,
                gd.is_active,

                pd.name AS public_name,
                pd.description AS public_description,
                pd.category AS public_category
            FROM group_disciplines gd
            LEFT JOIN public_disciplines pd 
                ON gd.discipline_ref = pd.id
            WHERE gd.group_id = ? AND gd.discipline_uid = ?
            LIMIT 1
            `,
                [group_id, discipline_uid],
            );

            if (rows.length === 0) {
                return null;
            }

            const row = rows[0];

            return {
                id: row.id,
                group_id: row.group_id,
                discipline_uid: row.discipline_uid,

                name: row.discipline_ref ? row.public_name : row.private_name,
                description: row.discipline_ref
                    ? row.public_description
                    : row.private_description,
                category: row.discipline_ref ? row.public_category : null,

                hours_total: row.hours_total,
                hours_lecture: row.hours_lecture,
                hours_practice: row.hours_practice,

                is_active: row.is_active,
            };
        } catch (error) {
            console.error("DisciplineService.getByUID error:", error);
            throw error;
        }
    }

    async getByID(discipline_id: number) {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                `
            SELECT 
                gd.id,
                gd.group_id,
                gd.discipline_uid,
                gd.discipline_ref,
                gd.name AS private_name,
                gd.description AS private_description,
                gd.hours_total,
                gd.hours_lecture,
                gd.hours_practice,
                gd.is_active,

                pd.name AS public_name,
                pd.description AS public_description,
                pd.category AS public_category
            FROM group_disciplines gd
            LEFT JOIN public_disciplines pd 
                ON gd.discipline_ref = pd.id
            WHERE gd.id = ?
            LIMIT 1
            `,
                [discipline_id],
            );

            if (rows.length === 0) {
                return null;
            }

            const row = rows[0];

            return {
                id: row.id,
                group_id: row.group_id,
                discipline_uid: row.discipline_uid,

                name: row.discipline_ref ? row.public_name : row.private_name,
                description: row.discipline_ref
                    ? row.public_description
                    : row.private_description,
                category: row.discipline_ref ? row.public_category : null,

                hours_total: row.hours_total,
                hours_lecture: row.hours_lecture,
                hours_practice: row.hours_practice,

                is_active: row.is_active,
            };
        } catch (error) {
            console.error("DisciplineService.getByUID error:", error);
            throw error;
        }
    }

    // =========================
    // CLEANUP / MERGE (на будущее)
    // =========================

    // Привязать приватные дисциплины к публичной
    async attachToPublicDiscipline(
        public_id: number,
        name: string,
    ): Promise<number> {
        try {
            const [result] = await this.db.execute<ResultSetHeader>(
                `
                UPDATE group_disciplines
                SET discipline_ref = ?
                WHERE discipline_ref IS NULL AND name = ?
                `,
                [public_id, name],
            );

            return result.affectedRows;
        } catch (err) {
            throw err;
        }
    }

    // Деактивировать дисциплину в группе
    async deactivateGroupDiscipline(discipline_uid: string): Promise<void> {
        try {
            await this.db.execute(
                "UPDATE group_disciplines SET is_active = false WHERE discipline_uid = ?",
                [discipline_uid],
            );
        } catch (err) {
            throw err;
        }
    }
}
