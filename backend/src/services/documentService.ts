import { Pool, RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { GroupRequest, GroupDocument } from "../types/index";
import { generateUUID } from "./cryptoService";

export class DocumentService {
    private db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    // =========================
    // CREATE
    // =========================

    async newDocument(
        student_id: number,
        document_type: string,
        description: string | null,
        status: string,
        start_date: string | null,
        end_date: string | null,
        creator: number,
        approver?: number | null,
    ): Promise<number> {
        try {
            const document_uid = generateUUID();

            const approved_at = approver ? new Date() : null;

            const [result] = await this.db.execute<ResultSetHeader>(
                `INSERT INTO group_documents
                (document_uid, student_id, document_type, description, status, start_date, end_date, created_by, approved_by, approved_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    document_uid,
                    student_id,
                    document_type,
                    description || null,
                    status,
                    start_date || null,
                    end_date || null,
                    creator,
                    approver || null,
                    approved_at,
                ],
            );

            return result.insertId;
        } catch (err) {
            throw err;
        }
    }

    async newRequest(
        document_id: number | null,
        payload: string | null,
        request_type: string,
        creator: number,
    ): Promise<number> {
        try {
            const request_uid = generateUUID();

            const [result] = await this.db.execute<ResultSetHeader>(
                `INSERT INTO group_requests
                (request_uid, document_id, payload, request_type, created_by)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    request_uid,
                    document_id || null,
                    payload || null,
                    request_type,
                    creator,
                ],
            );

            return result.insertId;
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // GET DOCUMENT
    // =========================

    async getDocumentByID(id: number): Promise<GroupDocument | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_documents WHERE id = ? LIMIT 1",
                [id],
            );

            return rows.length ? (rows[0] as GroupDocument) : null;
        } catch (err) {
            throw err;
        }
    }

    async getDocumentByUID(uid: string): Promise<GroupDocument | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_documents WHERE document_uid = ? LIMIT 1",
                [uid],
            );

            return rows.length ? (rows[0] as GroupDocument) : null;
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // GET REQUEST
    // =========================

    async getRequestByID(id: number): Promise<GroupRequest | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_requests WHERE id = ? LIMIT 1",
                [id],
            );

            return rows.length ? (rows[0] as GroupRequest) : null;
        } catch (err) {
            throw err;
        }
    }

    async getRequestByUID(uid: string): Promise<GroupRequest | null> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_requests WHERE request_uid = ? LIMIT 1",
                [uid],
            );

            return rows.length ? (rows[0] as GroupRequest) : null;
        } catch (err) {
            throw err;
        }
    }

    async getLastRequestByDocumentAndType(
        document_id: number,
        request_type: string,
        created_by: number,
    ): Promise<GroupRequest | null> {
        const [rows] = await this.db.query<RowDataPacket[]>(
            `SELECT * FROM group_requests
             WHERE document_id = ? AND request_type = ? AND created_by = ?
             ORDER BY id DESC
             LIMIT 1`,
            [document_id, request_type, created_by],
        );

        return rows.length ? (rows[0] as GroupRequest) : null;
    }

    // =========================
    // STUDENT DATA
    // =========================

    async getStudentDocument(student_id: number): Promise<GroupDocument[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_documents WHERE student_id = ?",
                [student_id],
            );

            return rows as GroupDocument[];
        } catch (err) {
            throw err;
        }
    }

    async getStudentRequest(account_id: number): Promise<GroupRequest[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                "SELECT * FROM group_requests WHERE created_by = ?",
                [account_id],
            );

            return rows as GroupRequest[];
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // GROUP DATA
    // =========================

    async getDocumentGroup(group_id: number): Promise<GroupDocument[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                `
                SELECT gd.*
                FROM group_documents gd
                JOIN group_students gs ON gd.student_id = gs.id
                WHERE gs.group_id = ?
                `,
                [group_id],
            );

            return rows as GroupDocument[];
        } catch (err) {
            throw err;
        }
    }

    async getRequestGroup(group_id: number): Promise<GroupRequest[]> {
        try {
            const [rows] = await this.db.query<RowDataPacket[]>(
                `
                SELECT gr.*
                FROM group_requests gr
                JOIN group_students gs ON gr.created_by = gs.id
                WHERE gs.group_id = ?
                `,
                [group_id],
            );

            return rows as GroupRequest[];
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // DELETE
    // =========================

    async removeRequest(id: number): Promise<void> {
        try {
            await this.db.execute("DELETE FROM group_requests WHERE id = ?", [id]);
        } catch (err) {
            throw err;
        }
    }

    async removeDocument(id: number): Promise<void> {
        try {
            await this.db.execute("DELETE FROM group_documents WHERE id = ?", [id]);
        } catch (err) {
            throw err;
        }
    }

    // =========================
    // APPROVE
    // =========================

    async approveDocument(
        document_id: number,
        moderator_id: number,
    ): Promise<void> {
        try {
            await this.db.execute(
                `UPDATE group_documents
                SET approved_by = ?, approved_at = NOW()
                WHERE id = ?`,
                [moderator_id, document_id],
            );
        } catch (err) {
            throw err;
        }
    }

    async changeDatesDocument(
        doc_id: number,
        start_date?: string | null,
        end_date?: string | null,
    ): Promise<void> {
        try {
            const fields: string[] = [];
            const values: any[] = [];

            if (
                start_date !== undefined &&
                start_date !== null &&
                start_date !== ""
            ) {
                fields.push("start_date = ?");
                values.push(start_date);
            }

            if (end_date !== undefined && end_date !== null && end_date !== "") {
                fields.push("end_date = ?");
                values.push(end_date);
            }

            if (fields.length === 0) {
                return; // нечего обновлять
            }

            values.push(doc_id);

            await this.db.execute(
                `UPDATE group_documents SET ${fields.join(", ")} WHERE id = ?`,
                values,
            );
        } catch (err) {
            throw err;
        }
    }
}
