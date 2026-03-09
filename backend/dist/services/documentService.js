"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentService = void 0;
const cryptoService_1 = require("./cryptoService");
class DocumentService {
    constructor(db) {
        this.db = db;
    }
    // =========================
    // CREATE
    // =========================
    async newDocument(student_id, document_type, description, status, start_date, end_date, creator, approver) {
        try {
            const document_uid = (0, cryptoService_1.generateUUID)();
            const approved_at = approver ? new Date() : null;
            const [result] = await this.db.execute(`INSERT INTO group_documents
                (document_uid, student_id, document_type, description, status, start_date, end_date, created_by, approved_by, approved_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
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
            ]);
            return result.insertId;
        }
        catch (err) {
            throw err;
        }
    }
    async newRequest(document_id, payload, request_type, creator) {
        try {
            const request_uid = (0, cryptoService_1.generateUUID)();
            const [result] = await this.db.execute(`INSERT INTO group_requests
                (request_uid, document_id, payload, request_type, created_by)
                VALUES (?, ?, ?, ?, ?)`, [
                request_uid,
                document_id || null,
                payload || null,
                request_type,
                creator,
            ]);
            return result.insertId;
        }
        catch (err) {
            throw err;
        }
    }
    // =========================
    // GET DOCUMENT
    // =========================
    async getDocumentByID(id) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_documents WHERE id = ? LIMIT 1", [id]);
            return rows.length ? rows[0] : null;
        }
        catch (err) {
            throw err;
        }
    }
    async getDocumentByUID(uid) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_documents WHERE document_uid = ? LIMIT 1", [uid]);
            return rows.length ? rows[0] : null;
        }
        catch (err) {
            throw err;
        }
    }
    // =========================
    // GET REQUEST
    // =========================
    async getRequestByID(id) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_requests WHERE id = ? LIMIT 1", [id]);
            return rows.length ? rows[0] : null;
        }
        catch (err) {
            throw err;
        }
    }
    async getRequestByUID(uid) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_requests WHERE request_uid = ? LIMIT 1", [uid]);
            return rows.length ? rows[0] : null;
        }
        catch (err) {
            throw err;
        }
    }
    async getLastRequestByDocumentAndType(document_id, request_type, created_by) {
        const [rows] = await this.db.query(`SELECT * FROM group_requests
             WHERE document_id = ? AND request_type = ? AND created_by = ?
             ORDER BY id DESC
             LIMIT 1`, [document_id, request_type, created_by]);
        return rows.length ? rows[0] : null;
    }
    // =========================
    // STUDENT DATA
    // =========================
    async getStudentDocument(student_id) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_documents WHERE student_id = ?", [student_id]);
            return rows;
        }
        catch (err) {
            throw err;
        }
    }
    async getStudentRequest(account_id) {
        try {
            const [rows] = await this.db.query("SELECT * FROM group_requests WHERE created_by = ?", [account_id]);
            return rows;
        }
        catch (err) {
            throw err;
        }
    }
    // =========================
    // GROUP DATA
    // =========================
    async getDocumentGroup(group_id) {
        try {
            const [rows] = await this.db.query(`
                SELECT gd.*
                FROM group_documents gd
                JOIN group_students gs ON gd.student_id = gs.id
                WHERE gs.group_id = ?
                `, [group_id]);
            return rows;
        }
        catch (err) {
            throw err;
        }
    }
    async getRequestGroup(group_id) {
        try {
            const [rows] = await this.db.query(`
                SELECT gr.*
                FROM group_requests gr
                JOIN group_students gs ON gr.created_by = gs.id
                WHERE gs.group_id = ?
                `, [group_id]);
            return rows;
        }
        catch (err) {
            throw err;
        }
    }
    // =========================
    // DELETE
    // =========================
    async removeRequest(id) {
        try {
            await this.db.execute("DELETE FROM group_requests WHERE id = ?", [id]);
        }
        catch (err) {
            throw err;
        }
    }
    async removeDocument(id) {
        try {
            await this.db.execute("DELETE FROM group_documents WHERE id = ?", [id]);
        }
        catch (err) {
            throw err;
        }
    }
    // =========================
    // APPROVE
    // =========================
    async approveDocument(document_id, moderator_id) {
        try {
            await this.db.execute(`UPDATE group_documents
                SET approved_by = ?, approved_at = NOW()
                WHERE id = ?`, [moderator_id, document_id]);
        }
        catch (err) {
            throw err;
        }
    }
    async changeDatesDocument(doc_id, start_date, end_date) {
        try {
            const fields = [];
            const values = [];
            if (start_date !== undefined &&
                start_date !== null &&
                start_date !== "") {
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
            await this.db.execute(`UPDATE group_documents SET ${fields.join(", ")} WHERE id = ?`, values);
        }
        catch (err) {
            throw err;
        }
    }
}
exports.DocumentService = DocumentService;
